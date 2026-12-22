// Test «¿Tus correos llegan a la bandeja de entrada?»: revisa en el DNS del dominio
// lo que miran Gmail, Outlook y Yahoo antes de aceptar un correo (MX, SPF, DKIM y
// DMARC). Solo consulta registros públicos: no envía ningún correo.
//
// Criterios (revisados el 22/12/2026):
//   Google   https://support.google.com/a/answer/81126 (requisitos para remitentes)
//   Yahoo    https://senders.yahooinc.com/best-practices/
//   SPF      RFC 7208 · DKIM RFC 6376 · DMARC RFC 7489
import dns from 'node:dns';

export type BloqueCorreo = 'recibir' | 'firmar' | 'politica';
export const BLOQUES_CORREO: Record<BloqueCorreo, string> = {
  recibir: '¿Puede recibir correo?',
  firmar: '¿Demuestra que los correos son tuyos?',
  politica: '¿Qué pasa con los correos falsos?',
};
export type Estado = 'ok' | 'aviso' | 'fallo' | 'nc';
export interface Comprobacion {
  id: string; bloque: BloqueCorreo; titulo: string; estado: Estado;
  critico?: boolean; detalle: string; causa?: string; solucion?: string; codigo?: string;
}
export type Nivel = 'sinbuzon' | 'spam' | 'mejorable' | 'bien';
export interface Resultado {
  dominio: string; etiqueta: string; nivel: Nivel; titular: string; resumen: string;
  causas: string[]; bien: number; total: number; comprobaciones: Comprobacion[];
}

/** Lo que el test necesita del DNS. `null` = el nombre no existe o no tiene ese registro. */
export interface Dns {
  mx(d: string): Promise<{ exchange: string; priority: number }[] | null>;
  txt(d: string): Promise<string[] | null>;
  existe(d: string): Promise<boolean>;
}
const NO_HAY = new Set(['ENODATA', 'ENOTFOUND', 'NXDOMAIN']);
export function dnsReal(): Dns {
  const r = new dns.promises.Resolver({ timeout: 3000, tries: 2 });
  const o = <T>(p: Promise<T>) => p.catch((e: NodeJS.ErrnoException) => { if (NO_HAY.has(e.code ?? '')) return null; throw e; });
  return {
    mx: (d) => o(r.resolveMx(d)),
    txt: async (d) => { const t = await o(r.resolveTxt(d)); return t ? t.map((x) => x.join('')) : null; },
    existe: async (d) => {
      const [a, b, m] = await Promise.all([o(r.resolve4(d)), o(r.resolve6(d)), o(r.resolveMx(d))]);
      return !!(a?.length || b?.length || m?.length);
    },
  };
}

export class ErrorAnalisis extends Error {
  constructor(public codigo: 'web' | 'no_existe' | 'dns') { super(codigo); }
}

/** «ana@empresa.es», «www.empresa.es», «https://empresa.es/x» → «empresa.es». */
export function dominioDe(entrada: string): string | null {
  let s = entrada.trim().toLowerCase();
  if (!s || s.length > 250) return null;
  if (s.includes('@')) s = s.split('@').pop()!;
  try { s = new URL(/^[a-z][a-z\d+.-]*:\/\//.test(s) ? s : `https://${s}`).hostname; } catch { return null; }
  s = s.replace(/\.$/, '').replace(/^www\./, '');
  if (!/^([a-z\d]([a-z\d-]{0,61}[a-z\d])?\.)+[a-z\d-]{2,63}$/.test(s) || /^\d+(\.\d+)+$/.test(s)) return null;
  return s;
}

// Proveedores por su MX: sirven para decir dónde se arregla y qué selector DKIM probar.
const PROVEEDORES: [RegExp, string, string[], string][] = [
  [/google\.com$|googlemail\.com$/, 'Google Workspace', ['google'], 'include:_spf.google.com'],
  [/outlook\.com$|office365|microsoft/, 'Microsoft 365', ['selector1', 'selector2'], 'include:spf.protection.outlook.com'],
  [/zoho\./, 'Zoho Mail', ['zmail', 'zoho'], 'include:zoho.eu'],
  [/ionos\.|1and1|kundenserver|perfora\.net/, 'IONOS', ['s1-ionos', 's2-ionos', 's42582890'], 'include:_spf-eu.ionos.com'],
  [/ovh\.net$/, 'OVHcloud', ['ovhmo-selector-1', 'ovhex'], 'include:mx.ovh.com'],
  [/hostinger/, 'Hostinger', ['hostingermail1', 'hostingermail2', 'default'], 'include:_spf.mail.hostinger.com'],
  [/secureserver\.net$/, 'GoDaddy', ['default'], 'include:secureserver.net'],
  [/dondominio|dinahosting|raiolanetworks|webempresa|cdmon|arsys|piensasolutions|hostalia|nominalia/, 'tu hosting', ['default', 'mail', 'dkim'], ''],
];
// Selectores de las herramientas de envío más usadas (newsletter, CRM, transaccional).
const SELECTORES = ['default', 'mail', 'dkim', 'k1', 'k2', 's1', 's2', 'sm1', 'sm2', 'pm', 'mandrill', 'mte1', 'resend', 'brevo1', 'brevo2', 'mailjet', 'hs1', 'hs2', 'ml', 'litesrv', 'cm', 'acumbamail', 'everlytickey1', 'smtpapi', 'fbs', 'krs', 'kl', 'kl2', 'turbo-smtp', 'sendinblue', 'mailchimp'];

const corta = (s: string, n = 120) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function analizar(dominio: string, d: Dns = dnsReal()): Promise<Resultado> {
  let mx: Awaited<ReturnType<Dns['mx']>>, txt: string[] | null, dmarcTxt: string[] | null;
  try {
    [mx, txt, dmarcTxt] = await Promise.all([d.mx(dominio), d.txt(dominio), d.txt(`_dmarc.${dominio}`)]);
  } catch { throw new ErrorAnalisis('dns'); }
  if (!mx?.length && !txt?.length && !(await d.existe(dominio).catch(() => false))) throw new ErrorAnalisis('no_existe');

  const c: Comprobacion[] = [];
  const pon = (x: Comprobacion) => { if (x.estado === 'ok' || x.estado === 'nc') { delete x.causa; delete x.solucion; delete x.codigo; } c.push(x); };

  // ── Recibir ──
  const nulo = mx?.length === 1 && mx[0].exchange.replace(/\.$/, '') === '';   // «MX nulo»: no acepta correo a propósito
  const servidores = (mx ?? []).filter((m) => m.exchange).sort((a, b) => a.priority - b.priority).map((m) => m.exchange.toLowerCase().replace(/\.$/, ''));
  const prov = PROVEEDORES.find(([re]) => servidores.some((s) => re.test(s)));
  pon({
    id: 'mx', bloque: 'recibir', titulo: 'Servidor de correo', critico: true,
    estado: servidores.length ? 'ok' : 'fallo',
    detalle: servidores.length ? `Los correos a @${dominio} los recibe ${prov ? prov[1] === 'tu hosting' ? `tu hosting (${servidores[0]})` : prov[1] : servidores[0]}.`
      : nulo ? 'El dominio declara que no recibe correo.' : `El dominio no tiene servidor de correo (registro MX): los correos a @${dominio} no llegan.`,
    causa: 'Si tus clientes te responden y el correo rebota, pierdes la conversación. Y muchos filtros desconfían de quien envía desde un dominio que no puede recibir.',
    solucion: 'Contrata el correo (Google Workspace, Microsoft 365 o el de tu hosting) y añade en el DNS los registros MX que te indique.',
  });

  // ── SPF ──
  const spfs = (txt ?? []).filter((t) => /^v=spf1(\s|$)/i.test(t.trim()));
  const spf = spfs[0]?.trim() ?? '';
  const todo = /\s([+~?-]?)all\b/i.exec(spf)?.[1] ?? (/\sredirect=/i.test(spf) ? '~' : undefined);
  const consultas = spf ? await contarConsultas(spf, d) : 0;
  const sugerido = `v=spf1 ${[prov?.[3], 'include:…'].filter(Boolean).join(' ')} ~all`;
  pon({
    id: 'spf', bloque: 'firmar', titulo: 'Lista de servidores autorizados (SPF)', critico: true,
    estado: !spf ? 'fallo' : spfs.length > 1 || todo === '+' || todo === '' && /\sall\b/i.test(spf) ? 'fallo' : consultas > 10 || todo === '?' || todo === undefined ? 'aviso' : 'ok',
    detalle: !spf ? 'Tu dominio no tiene registro SPF.'
      : spfs.length > 1 ? `Tu dominio tiene ${spfs.length} registros SPF. Solo puede haber uno: con dos, ninguno vale.`
      : todo === '+' || (todo === '' && /\sall\b/i.test(spf)) ? 'Tu SPF termina en «+all»: autoriza a cualquier servidor del mundo a enviar en tu nombre.'
      : consultas > 10 ? `Tu SPF necesita ${consultas} consultas y el máximo es 10: muchos servidores lo dan por roto.`
      : todo === '?' || todo === undefined ? `Tu SPF existe, pero no dice qué hacer con los servidores que no están en la lista: «${corta(spf, 90)}».`
      : `Tu SPF está bien formado: «${corta(spf, 90)}».`,
    causa: 'Gmail y Yahoo exigen SPF o DKIM a cualquiera que les envíe correo, y ambos (con DMARC) a quien envía en cantidad. Sin un SPF válido, tus correos tienen muchas más papeletas de acabar en spam.',
    solucion: spfs.length > 1 ? 'Junta todos los «include» en un único registro SPF y borra los demás. Debe quedar uno solo, como el de abajo.'
      : consultas > 10 ? 'Quita de la lista los servicios que ya no usas o pide a quien gestione tu DNS que «aplane» el SPF. Cada «include», «a» y «mx» cuenta como una consulta.'
      : 'Crea (o corrige) un registro TXT en el dominio con la lista de servicios que envían en tu nombre: tu correo y las herramientas de newsletter, CRM o tienda online. Termínalo en «~all».',
    codigo: `Tipo: TXT · Nombre: @ (${dominio})\nValor: ${spfs.length > 1 ? spfs.join(' + ') + ' → un único v=spf1 …' : sugerido}`,
  });

  // ── DKIM ──
  const probar = [...new Set([...(prov?.[2] ?? []), ...SELECTORES])];
  const hallados: string[] = [];
  await Promise.all(probar.map(async (s) => {
    const t = await d.txt(`${s}._domainkey.${dominio}`).catch(() => null);
    if (t?.some((x) => /(^|;)\s*(v=DKIM1|k=rsa|k=ed25519|p=[A-Za-z0-9+/])/i.test(x))) hallados.push(s);
  }));
  const conocido = !!prov && prov[1] !== 'tu hosting';
  pon({
    id: 'dkim', bloque: 'firmar', titulo: 'Firma de los correos (DKIM)',
    estado: hallados.length ? 'ok' : conocido ? 'fallo' : 'aviso',
    detalle: hallados.length ? `Hemos encontrado la firma DKIM (${hallados.sort().slice(0, 4).join(', ')}).`
      : conocido ? `No hemos encontrado la firma DKIM de ${prov![1]} en tu dominio.`
      : 'No hemos encontrado la firma DKIM con los nombres habituales. Puede existir con otro nombre: confírmalo en el panel de tu correo.',
    causa: 'La firma DKIM demuestra que el correo sale de verdad de tu empresa y que nadie lo ha tocado por el camino. Sin ella, Gmail y Outlook se fían menos.',
    solucion: prov?.[1] === 'Google Workspace' ? 'En la consola de Google Workspace: Aplicaciones → Gmail → Autenticar correo electrónico → Generar registro. Pega el TXT que te da en tu DNS y pulsa «Iniciar autenticación».'
      : prov?.[1] === 'Microsoft 365' ? 'En Microsoft Defender: Correo electrónico y colaboración → Directivas → Autenticación de correo → DKIM. Crea los dos CNAME (selector1 y selector2) en tu DNS y activa la firma.'
      : 'Activa DKIM en el panel de tu proveedor de correo y en cada herramienta que envía en tu nombre (newsletter, CRM, tienda). Cada una te da un registro para pegar en el DNS.',
  });

  // ── DMARC ──
  const dmarc = (dmarcTxt ?? []).map((t) => t.trim()).find((t) => /^v=DMARC1/i.test(t)) ?? '';
  const politica = /(?:^|;)\s*p\s*=\s*(none|quarantine|reject)/i.exec(dmarc)?.[1]?.toLowerCase();
  const pct = Number(/(?:^|;)\s*pct\s*=\s*(\d+)/i.exec(dmarc)?.[1] ?? 100);
  const informes = /(?:^|;)\s*rua\s*=/i.test(dmarc);
  pon({
    id: 'dmarc', bloque: 'politica', titulo: 'Política contra suplantaciones (DMARC)', critico: !dmarc,
    estado: !dmarc || !politica ? 'fallo' : politica === 'none' || pct < 100 ? 'aviso' : 'ok',
    detalle: !dmarc ? 'Tu dominio no tiene registro DMARC.'
      : !politica ? `Tu registro DMARC está mal escrito: «${corta(dmarc, 90)}».`
      : politica === 'none' ? 'Tienes DMARC en modo «solo observar» (p=none): los correos que se hacen pasar por ti llegan igual.'
      : pct < 100 ? `Tu DMARC solo se aplica al ${pct} % de los correos.`
      : `Tu DMARC pide ${politica === 'reject' ? 'rechazar' : 'mandar a spam'} los correos que se hacen pasar por ti.`,
    causa: !dmarc || !politica ? 'Gmail y Yahoo exigen DMARC a quien envía en cantidad. Sin él, cualquiera puede mandar correos con tu nombre, y tus envíos legítimos pierden puntos.'
      : 'Es un buen primer paso, pero mientras siga así no protege tu marca: alguien puede enviar facturas falsas con tu dominio.',
    solucion: !dmarc || !politica ? 'Crea este registro TXT. Empieza con p=none unas semanas para recibir los informes, comprueba que tus envíos pasan SPF y DKIM, y sube a p=quarantine.'
      : 'Revisa los informes DMARC unas semanas. Cuando tus envíos legítimos pasen SPF o DKIM, cambia a p=quarantine y, más adelante, a p=reject.',
    codigo: `Tipo: TXT · Nombre: _dmarc.${dominio}\nValor: v=DMARC1; p=${!dmarc || !politica ? 'none' : 'quarantine'}; rua=mailto:dmarc@${dominio}; adkim=r; aspf=r`,
  });
  if (dmarc && politica) pon({
    id: 'informes', bloque: 'politica', titulo: 'Informes de quién envía en tu nombre',
    estado: informes ? 'ok' : 'aviso',
    detalle: informes ? 'Recibes los informes DMARC de los grandes proveedores.' : 'Tu DMARC no pide informes (falta «rua»), así que no sabes quién envía correos con tu dominio.',
    causa: 'Sin informes no puedes subir a una política más estricta con seguridad ni detectar suplantaciones.',
    solucion: 'Añade «rua=mailto:» con un buzón que revises (o un servicio gratuito de informes DMARC) a tu registro DMARC.',
  });

  return { dominio, etiqueta: `@${dominio}`, comprobaciones: c, ...veredicto(c) };
}

/** Consultas DNS que cuesta evaluar un SPF (máximo 10 según RFC 7208), con sus «include». */
async function contarConsultas(spf: string, d: Dns, vistos = new Set<string>(), nivel = 0): Promise<number> {
  if (nivel > 5) return 0;
  let n = 0;
  for (const t of spf.split(/\s+/)) {
    const m = /^[+~?-]?(include|redirect)[:=](\S+)$/i.exec(t);
    if (m) {
      n++;
      const dest = m[2].toLowerCase();
      if (vistos.has(dest)) continue;
      vistos.add(dest);
      const sub = (await d.txt(dest).catch(() => null))?.find((x) => /^v=spf1/i.test(x));
      if (sub) n += await contarConsultas(sub, d, vistos, nivel + 1);
    } else if (/^[+~?-]?(a|mx|ptr|exists)([:/]|$)/i.test(t)) n++;
  }
  return n;
}

function veredicto(c: Comprobacion[]) {
  const mal = c.filter((x) => x.estado === 'fallo' || x.estado === 'aviso');
  const ORDEN = ['spf', 'dmarc', 'dkim', 'mx', 'informes'];
  const peso = (x: Comprobacion) => (x.estado === 'fallo' ? 0 : 100) + ORDEN.indexOf(x.id);
  const causas = [...mal].sort((a, b) => peso(a) - peso(b)).slice(0, 3).map((x) => x.id);
  const medidas = c.filter((x) => x.estado !== 'nc');
  const base = { causas, bien: medidas.filter((x) => x.estado === 'ok').length, total: medidas.length };
  const falla = (id: string) => c.some((x) => x.id === id && x.estado === 'fallo');
  if (falla('mx')) return { ...base, nivel: 'sinbuzon' as const, titular: 'Tu dominio no puede recibir correo',
    resumen: 'Quien te escriba o responda a tus correos recibirá un error. Es lo primero que hay que arreglar, y los filtros de spam también lo tienen en cuenta.' };
  if (falla('spf') || falla('dmarc') || falla('dkim')) return { ...base, nivel: 'spam' as const, titular: 'Tus correos tienen papeletas de ir a spam',
    resumen: 'A tu dominio le falta parte de lo que Gmail, Outlook y Yahoo comprueban antes de dejar pasar un correo. Afecta a todo: presupuestos, facturas y newsletters.' };
  if (mal.length) return { ...base, nivel: 'mejorable' as const, titular: 'Tu correo está bien, pero se puede blindar',
    resumen: 'Lo básico está. Falta cerrar la puerta a quien quiera enviar correos haciéndose pasar por ti, y saber quién lo intenta.' };
  return { ...base, nivel: 'bien' as const, titular: 'Tu dominio está bien configurado',
    resumen: 'Tienes lo que piden los grandes proveedores de correo. Si aun así acabas en spam, el problema suele estar en el contenido, en la lista de contactos o en la herramienta de envío.' };
}
