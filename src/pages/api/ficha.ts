// POST /api/ficha/ — test de ficha de producto (lo enlaza el artículo de ecommerce).
//   { accion: 'analizar', web }   (web = dirección de la ficha)                          → resumen, sin pedir datos
//   { accion: 'informe', web, nombre, email, consent… }  → registra el lead, le manda
//     el informe con las soluciones y las devuelve para enseñarlas en la página
//
// El análisis del informe lo rehace (o lo recupera) el servidor: nunca se envía por
// correo un texto que venga del navegador. Usa las mismas variables de entorno que
// /api/contacto/ (RESEND_API_KEY, CONTACTO_DESTINO, CONTACTO_REMITENTE).
import type { APIRoute } from 'astro';
import { analizar, ErrorAnalisis, type Comprobacion, type Resultado } from '../../lib/ficha/analizar';
import { normalizarPagina } from '../../lib/visibilidad/red';
import { SITIO } from '../../data/sitio';

export const prerender = false;

const DESTINO_POR_DEFECTO = ['anamaria@eosstudio.es', 'gonzalomoldes@eosstudio.es'];
const EMAIL_RE = /^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const limpio = (v: unknown, max = 300) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, max) : '');

// Freno por IP y caché de 10 minutos, en la memoria de cada instancia: paran el uso
// normal repetido. Contra un abuso serio hace falta una regla en Vercel → Firewall.
const usos = new Map<string, number[]>();
function pasado(clave: string, max: number, minutos: number) {
  const ahora = Date.now();
  if (usos.size > 5000) usos.clear();
  const v = (usos.get(clave) ?? []).filter((t) => ahora - t < minutos * 60_000);
  if (v.length >= max) return true;
  usos.set(clave, [...v, ahora]);
  return false;
}
const cache = new Map<string, { t: number; r: Resultado }>();
async function resultado(web: string): Promise<Resultado> {
  const previo = cache.get(web);
  if (previo && Date.now() - previo.t < 600_000) return previo.r;
  const r = await analizar(web);
  if (cache.size > 200) cache.clear();
  cache.set(web, { t: Date.now(), r });
  return r;
}

const ESTADOS = { ok: 'Bien', aviso: 'Mejorable', fallo: 'Falla', nc: 'Sin comprobar' } as const;
const COLORES = { ok: '#2F6B2A', aviso: '#8A5A00', fallo: '#B3261E', nc: '#66687C' } as const;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'bad_request' }, 400);
  const informe = body.accion === 'informe';
  const web = normalizarPagina(limpio(body.web, 600));
  if (!web) return json({ ok: false, error: 'web' }, 422);

  // Trampa para bots, igual que en el resto de formularios.
  if (limpio(body.website)) return json({ ok: true });

  const nombre = limpio(body.nombre, 80);
  const email = limpio(body.email, 200).toLowerCase();
  if (informe) {
    if (!nombre || !EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid_input' }, 422);
    if (body.consent !== true) return json({ ok: false, error: 'consent_required' }, 422);
  }
  if (pasado(`${informe ? 'i' : 'a'}:${clientAddress}`, informe ? 5 : 12, informe ? 60 : 10)) return json({ ok: false, error: 'demasiadas' }, 429);

  const { RESEND_API_KEY, CONTACTO_DESTINO, CONTACTO_REMITENTE } = import.meta.env;
  if (informe && !RESEND_API_KEY) return json({ ok: false, error: 'not_configured' }, 503);

  let r: Resultado;
  try {
    r = await resultado(web);
  } catch (e) {
    if (e instanceof ErrorAnalisis) return json({ ok: false, error: e.codigo }, 422);
    console.error('Ficha', e);
    return json({ ok: false, error: 'analisis' }, 500);
  }

  if (!informe) {
    // Las soluciones no salen todavía: van en el informe.
    return json({ ok: true, resultado: { ...r, comprobaciones: r.comprobaciones.map(({ solucion: _s, codigo: _c, ...x }) => x) } });
  }

  const enviar = async (m: Record<string, unknown>, quien: string) => {
    try {
      const x = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: CONTACTO_REMITENTE || 'EOS Studio <web@eosstudio.es>', ...m }),
      });
      if (!x.ok) console.error(`Resend (${quien})`, x.status, await x.text());
      return x.ok;
    } catch (e) { console.error(`Resend (${quien})`, e); return false; }
  };

  const destino = CONTACTO_DESTINO ? CONTACTO_DESTINO.split(',').map((x: string) => x.trim()).filter(Boolean) : DESTINO_POR_DEFECTO;
  const [equipo, lead] = await Promise.all([
    enviar({ to: destino, reply_to: email, subject: `Test de ficha de producto: ${r.dominio} (${nombre})`, ...correoEquipo(r, body, nombre, email) }, 'equipo'),
    enviar({ to: [email], reply_to: SITIO.email, subject: `Tu informe de ficha de producto: ${r.producto || r.dominio}`, ...correoLead(r, nombre) }, 'lead'),
  ]);
  if (!equipo && !lead) return json({ ok: false, error: 'send_failed' }, 502);
  return json({ ok: true, enviado: lead, soluciones: Object.fromEntries(r.comprobaciones.filter((x) => x.solucion).map((x) => [x.id, { solucion: x.solucion, codigo: x.codigo }])) });
};

function correoEquipo(r: Resultado, body: Record<string, unknown>, nombre: string, email: string) {
  const filas: [string, string][] = [
    ['Nombre', nombre], ['Correo', email], ['Ficha', r.url], ['Producto', r.producto], ['Resultado', `${r.titular} (${r.bien} de ${r.total} bien)`],
    ...r.comprobaciones.filter((x) => x.estado === 'fallo' || x.estado === 'aviso').map((x): [string, string] => [ESTADOS[x.estado], `${x.titulo}: ${x.detalle}`]),
    ['Acepta recibir consejos', body.novedades === 'Sí' ? 'Sí' : 'No'], ['Página', limpio(body.pagina)], ['Origen de la visita', limpio(body.origen)],
  ].filter(([, v]) => v) as [string, string][];
  return {
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;">
<p style="margin:0 0 14px;color:#C8643B;font-family:Georgia,serif;font-style:italic;font-size:17px;">Lead del test de ficha de producto</p>
<table cellpadding="0" cellspacing="0" border="0">${filas.map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#7A6E78;vertical-align:top;white-space:nowrap;">${esc(k)}</td><td style="padding:6px 0;color:#1B1412;">${esc(v)}</td></tr>`).join('')}</table>
<p style="margin:18px 0 0;color:#7A6E78;font-size:13px;">Responde a este correo para contestar directamente a ${esc(nombre)}.</p></div>`,
    text: filas.map(([k, v]) => `${k}: ${v}`).join('\n'),
  };
}

function correoLead(r: Resultado, nombre: string) {
  const saludo = nombre.split(' ')[0];
  const orden = (x: Comprobacion) => (r.causas.includes(x.id) ? r.causas.indexOf(x.id) : 10);
  const arreglar = r.comprobaciones.filter((x) => x.solucion).sort((a, b) => orden(a) - orden(b));
  const resto = r.comprobaciones.filter((x) => !x.solucion);
  const bloque = (x: Comprobacion, i: number) => `<div style="margin:0 0 26px;padding:0 0 22px;border-bottom:1px solid #E6DED2;">
<p style="margin:0 0 4px;font-size:13px;font-weight:bold;color:${COLORES[x.estado]};">${ESTADOS[x.estado]}</p>
<p style="margin:0 0 8px;font-family:Georgia,serif;font-size:20px;line-height:1.25;">${i + 1}. ${esc(x.titulo)}</p>
<p style="margin:0 0 8px;">${esc(x.detalle)} ${esc(x.causa ?? '')}</p>
<p style="margin:0;"><b>Cómo arreglarlo:</b> ${esc(x.solucion ?? '')}</p>${x.codigo ? `
<pre style="margin:10px 0 0;padding:12px 14px;background:#F4F1EB;border-radius:8px;font-family:Consolas,Menlo,monospace;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word;">${esc(x.codigo)}</pre>` : ''}</div>`;
  const aviso = 'Hemos mirado la ficha desde fuera, como un navegador que no ejecuta JavaScript. No hemos entrado en el carrito ni en el pago, ni valorado tus fotos o tu precio frente a la competencia.';
  return {
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1B1412;max-width:600px;">
<p style="margin:0 0 16px;">Hola, ${esc(saludo)}:</p>
<p style="margin:0 0 6px;font-family:Georgia,serif;font-size:26px;line-height:1.2;">${esc(r.titular)}</p>
<p style="margin:0 0 16px;">${esc(r.resumen)}</p>
<p style="margin:0 0 26px;color:#4A3F3B;">${esc(r.producto || r.dominio)}: ${r.bien} de ${r.total} comprobaciones bien.</p>
${arreglar.length ? `<p style="margin:0 0 18px;font-family:Georgia,serif;font-style:italic;font-size:18px;color:#A8431C;">Qué arreglar, por orden</p>${arreglar.map(bloque).join('')}` : ''}
${resto.length ? `<p style="margin:0 0 8px;font-family:Georgia,serif;font-style:italic;font-size:18px;color:#A8431C;">El resto</p><ul style="margin:0 0 26px;padding-left:20px;">${resto.map((x) => `<li style="margin:0 0 6px;"><b>${esc(x.titulo)}</b> (${ESTADOS[x.estado].toLowerCase()}): ${esc(x.detalle)}</li>`).join('')}</ul>` : ''}
<p style="margin:0 0 16px;">${aviso} Si quieres que lo hagamos, responde a este correo: es gratis y sin compromiso.</p>
<p style="margin:24px 0 0;color:#7A6E78;font-size:13px;">EOS Studio · <a href="${SITIO.url}/" style="color:#A8431C;">eosstudio.es</a></p></div>`,
    text: [`Hola, ${saludo}:`, r.titular, r.resumen, `${r.producto || r.dominio}: ${r.bien} de ${r.total} comprobaciones bien.`,
      ...arreglar.map((x, i) => `${i + 1}. ${x.titulo} [${ESTADOS[x.estado]}]\n${x.detalle} ${x.causa ?? ''}\nCómo arreglarlo: ${x.solucion}${x.codigo ? `\n\n${x.codigo}` : ''}`),
      ...resto.map((x) => `- ${x.titulo} (${ESTADOS[x.estado].toLowerCase()}): ${x.detalle}`),
      `${aviso} Si quieres que lo hagamos, responde a este correo.`, 'EOS Studio · eosstudio.es'].join('\n\n'),
  };
}
