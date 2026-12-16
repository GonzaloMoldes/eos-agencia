// Saca de un HTML lo que ve un bot que no ejecuta JavaScript.
import { Parser } from 'htmlparser2';

export interface Enlace { href: string; texto: string }
export interface Pagina {
  titulo: string; descripcion: string; nombreSitio: string;
  metas: { nombre: string; valor: string }[];   // robots, googlebot, bingbot…
  h1: string[]; encabezados: string[]; enlaces: Enlace[];
  palabras: number; texto: string; scripts: number;
  schema: Record<string, unknown>[];
}

const OCULTOS = new Set(['script', 'style', 'noscript', 'template', 'svg', 'iframe', 'head']);
const limpio = (s: string) => s.replace(/\s+/g, ' ').trim();

export function leerPagina(html: string): Pagina {
  const p: Pagina = { titulo: '', descripcion: '', nombreSitio: '', metas: [], h1: [], encabezados: [], enlaces: [], palabras: 0, texto: '', scripts: 0, schema: [] };
  let ocultos = 0, enTitulo = false, svg = 0, json: string | null = null;
  let cab: { n: string; t: string } | null = null;
  let enlace: Enlace | null = null;
  const texto: string[] = [];

  const parser = new Parser({
    onopentag(n, a) {
      if (n === 'svg') svg++;
      if (OCULTOS.has(n)) ocultos++;
      if (n === 'title' && !svg && !p.titulo) enTitulo = true;
      if (n === 'script') {
        if ((a.type ?? '').toLowerCase().includes('ld+json')) json = '';
        else p.scripts++;
      }
      if (n === 'meta') {
        const nombre = (a.name ?? a.property ?? '').toLowerCase();
        const valor = a.content ?? '';
        if (nombre === 'description') p.descripcion ||= limpio(valor);
        else if (nombre === 'og:site_name') p.nombreSitio ||= limpio(valor);
        else if (['robots', 'googlebot', 'bingbot', 'oai-searchbot', 'perplexitybot', 'claude-searchbot'].includes(nombre)) p.metas.push({ nombre, valor: valor.toLowerCase() });
      }
      if (/^h[1-6]$/.test(n)) cab = { n, t: '' };
      if (n === 'a' && a.href && p.enlaces.length < 1500) { enlace = { href: a.href, texto: a['aria-label'] ?? '' }; p.enlaces.push(enlace); }
      if (n === 'img' && a.alt) { if (cab) cab.t += ` ${a.alt}`; if (enlace) enlace.texto += ` ${a.alt}`; }
      texto.push(' ');
    },
    ontext(t) {
      if (json !== null) { json += t; return; }
      if (enTitulo) { p.titulo += t; return; }
      if (ocultos) return;
      texto.push(t);
      if (cab) cab.t += t;
      if (enlace) enlace.texto += t;
    },
    onclosetag(n) {
      if (n === 'svg') svg--;
      if (OCULTOS.has(n)) ocultos--;
      if (n === 'title') enTitulo = false;
      if (n === 'script' && json !== null) {
        try { p.schema.push(...objetos(JSON.parse(json))); } catch { /* JSON-LD mal escrito: como si no estuviera */ }
        json = null;
      }
      if (cab && n === cab.n) { const t = limpio(cab.t); if (t) { p.encabezados.push(t); if (n === 'h1') p.h1.push(t); } cab = null; }
      if (n === 'a') enlace = null;
      texto.push(' ');
    },
  }, { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true });
  parser.write(html);
  parser.end();

  p.titulo = limpio(p.titulo);
  p.texto = limpio(texto.join(''));
  p.palabras = (p.texto.match(/[\p{L}\p{N}]{2,}/gu) ?? []).length;
  for (const e of p.enlaces) e.texto = limpio(e.texto);
  return p;
}

/** Aplana @graph, listas y objetos anidados. */
export function objetos(raiz: unknown): Record<string, unknown>[] {
  const salida: Record<string, unknown>[] = [];
  const pila: { x: unknown; n: number }[] = [{ x: raiz, n: 0 }];
  while (pila.length && salida.length < 500) {
    const { x, n } = pila.pop()!;
    if (!x || typeof x !== 'object' || n > 12) continue;
    if (!Array.isArray(x) && '@type' in x) salida.push(x as Record<string, unknown>);
    for (const v of Object.values(x)) pila.push({ x: v, n: n + 1 });
  }
  return salida;
}

export const tipos = (o: Record<string, unknown>) => [o['@type']].flat().map((t) => String(t).replace(/^.*[/#:]/, ''));
export const sinTildes = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
