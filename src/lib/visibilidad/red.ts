// Peticiones a webs de terceros desde nuestro servidor. La dirección la escribe
// cualquiera, así que hay que impedir que se use para llegar a redes internas
// (SSRF): solo http/https en sus puertos, nunca una IP escrita a mano, y la IP
// se valida en el momento de conectar (no antes), también en cada redirección.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import zlib from 'node:zlib';

export const AGENTE = 'Mozilla/5.0 (compatible; EOSStudio-Test/1.0; +https://www.eosstudio.es/)';

export type CodigoRed = 'dns' | 'privada' | 'tiempo' | 'tls' | 'conexion' | 'redirecciones' | 'url';
export class ErrorRed extends Error {
  constructor(public codigo: CodigoRed) { super(codigo); }
}

export interface Respuesta {
  url: string;                          // dirección final, tras las redirecciones
  estado: number;
  cabeceras: Record<string, string>;
  cuerpo: string;
}
export interface Opciones { agente?: string; soloEstado?: boolean; plazo?: number; max?: number }
export type Pedir = (url: string, o?: Opciones) => Promise<Respuesta>;

const NO_PUBLICAS = new net.BlockList();
for (const [red, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) NO_PUBLICAS.addSubnet(red, bits, 'ipv4');
// En IPv6 solo se admite el rango global (2000::/3), sin túneles ni documentación.
const GLOBAL6 = new net.BlockList();
GLOBAL6.addSubnet('2000::', 3, 'ipv6');
const NO_PUBLICAS6 = new net.BlockList();
for (const [red, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) NO_PUBLICAS6.addSubnet(red, bits, 'ipv6');

export function esPublica(ip: string): boolean {
  const v = net.isIP(ip);
  if (v === 4) return !NO_PUBLICAS.check(ip, 'ipv4');
  if (v === 6) return GLOBAL6.check(ip, 'ipv6') && !NO_PUBLICAS6.check(ip, 'ipv6');
  return false;
}

/** «miempresa.es», «www.miempresa.es/contacto»… → portada con https. null si no vale. */
export function normalizar(entrada: string): string | null {
  const s = entrada.trim();
  if (!s || s.length > 250 || /\s/.test(s)) return null;
  let u: URL;
  try { u = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  if (!urlValida(u)) return null;
  return `https://${u.hostname}/`;
}

/** Dirección completa de una página concreta (ficha de producto): conserva ruta y
 *  parámetros, quita el ancla y fuerza https. null si no vale. */
export function normalizarPagina(entrada: string): string | null {
  const s = entrada.trim();
  if (!s || s.length > 600 || /\s/.test(s)) return null;
  let u: URL;
  try { u = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  if (!urlValida(u)) return null;
  u.protocol = 'https:';
  u.hash = '';
  return u.href;
}

function urlValida(u: URL): boolean {
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
  if (u.port || u.username || u.password) return false;   // solo 80 y 443
  const h = u.hostname.replace(/\.$/, '');
  if (net.isIP(h.replace(/^\[|\]$/g, ''))) return false;
  return /^[a-z\d-]+(\.[a-z\d-]+)+$/i.test(h) && !/\.(local|internal|localhost|lan|home|arpa)$/i.test(h);
}

type Busqueda = (host: string, cb: (e: Error | null, ips: dns.LookupAddress[]) => void) => void;
export interface Entorno { buscar: Busqueda; publica: (ip: string) => boolean; valida: (u: URL) => boolean }
const REAL: Entorno = { buscar: (h, cb) => dns.lookup(h, { all: true }, cb), publica: esPublica, valida: urlValida };

// `entorno` solo se cambia en las pruebas.
export function crearPedir(entorno: Entorno = REAL): Pedir {
  const lookup = ((host: string, opc: dns.LookupOptions, cb: (...a: unknown[]) => void) => {
    entorno.buscar(host, (e, ips) => {
      if (e || !ips?.length) return cb(new ErrorRed('dns'));
      if (!ips.every((x) => entorno.publica(x.address))) return cb(new ErrorRed('privada'));
      return opc.all ? cb(null, ips) : cb(null, ips[0].address, ips[0].family);
    });
  }) as unknown as net.LookupFunction;

  const una = (u: URL, o: Opciones, fin: number) => new Promise<Respuesta>((ok, mal) => {
    const queda = fin - Date.now();
    if (queda <= 0) return mal(new ErrorRed('tiempo'));
    const max = o.max ?? 1_500_000;
    const req = (u.protocol === 'https:' ? https : http).request(u, {
      lookup,
      agent: false,
      headers: {
        'User-Agent': o.agente ?? AGENTE,
        Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5',
        'Accept-Language': 'es-ES,es;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
      },
    });
    const reloj = setTimeout(() => acabar(new ErrorRed('tiempo')), queda);
    let hecho = false;
    function acabar(e: Error | null, r?: Respuesta) {
      if (hecho) return;
      hecho = true;
      clearTimeout(reloj);
      req.destroy();
      if (e) mal(e); else ok(r!);
    }
    req.on('error', (e: NodeJS.ErrnoException) => acabar(e instanceof ErrorRed ? e : new ErrorRed(/CERT|SSL|TLS|SELF_SIGNED|ALTNAME/i.test(`${e.code} ${e.message}`) ? 'tls' : 'conexion')));
    req.on('response', (res) => {
      const cabeceras: Record<string, string> = {};
      for (const [k, v] of Object.entries(res.headers)) cabeceras[k] = Array.isArray(v) ? v.join(', ') : v ?? '';
      const estado = res.statusCode ?? 0;
      const base = { url: u.href, estado, cabeceras };
      if (o.soloEstado || (estado >= 300 && estado < 400)) return acabar(null, { ...base, cuerpo: '' });

      const cod = (cabeceras['content-encoding'] ?? '').toLowerCase();
      const flujo = cod === 'gzip' || cod === 'x-gzip' ? res.pipe(zlib.createGunzip())
        : cod === 'br' ? res.pipe(zlib.createBrotliDecompress())
        : cod === 'deflate' ? res.pipe(zlib.createInflate()) : res;
      const trozos: Buffer[] = [];
      let total = 0;
      // El tope se mide ya descomprimido: una página «bomba» se corta igual.
      const entregar = () => acabar(null, { ...base, cuerpo: decodificar(Buffer.concat(trozos).subarray(0, max), cabeceras['content-type'] ?? '') });
      flujo.on('data', (b: Buffer) => { trozos.push(b); total += b.length; if (total >= max) entregar(); });
      flujo.on('end', entregar);
      flujo.on('error', () => acabar(new ErrorRed('conexion')));
      res.on('error', () => acabar(new ErrorRed('conexion')));
      res.on('aborted', () => acabar(new ErrorRed('conexion')));
    });
    req.end();
  });

  return async (url, o = {}) => {
    const fin = Date.now() + (o.plazo ?? 8000);
    let u = new URL(url);
    for (let i = 0; i <= 6; i++) {
      if (!entorno.valida(u)) throw new ErrorRed('url');
      const r = await una(u, o, fin);
      const destino = r.cabeceras.location;
      if (![301, 302, 303, 307, 308].includes(r.estado) || !destino) return r;
      try { u = new URL(destino, u); } catch { throw new ErrorRed('url'); }
    }
    throw new ErrorRed('redirecciones');
  };
}

function decodificar(b: Buffer, tipo: string): string {
  const juego = /charset=["']?([\w-]+)/i.exec(tipo)?.[1]
    ?? /<meta[^>]{0,200}charset=["']?([\w-]+)/i.exec(b.subarray(0, 4096).toString('latin1'))?.[1] ?? 'utf-8';
  try { return new TextDecoder(juego).decode(b); } catch { return new TextDecoder('utf-8').decode(b); }
}
