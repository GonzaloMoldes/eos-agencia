// Test «¿Mides lo que te traen tus anuncios?»: busca en el código de una página las
// etiquetas de analítica y de anuncios, el banner de cookies y el modo de
// consentimiento de Google, y las formas de contacto que se pueden medir. También
// lee los contenedores de Google Tag Manager, que son públicos. No ejecuta
// JavaScript: lo que se configura dentro de GA4 o de las plataformas no se ve.
//
// Criterios (revisados el 22/12/2026):
//   Consent Mode v2  https://developers.google.com/tag-platform/security/guides/consent
//   Requisito UE     https://support.google.com/google-ads/answer/14310715
import { Parser } from 'htmlparser2';
import { crearPedir, ErrorRed, type Pedir, type Respuesta } from '../visibilidad/red';

export type BloqueMedicion = 'medir' | 'permiso' | 'contacto';
export const BLOQUES_MEDICION: Record<BloqueMedicion, string> = {
  medir: '¿Mides lo que pasa en tu web?',
  permiso: '¿Pides permiso como exige Google?',
  contacto: '¿Hay contactos que medir?',
};
export type Estado = 'ok' | 'aviso' | 'fallo' | 'nc';
export interface Comprobacion {
  id: string; bloque: BloqueMedicion; titulo: string; estado: Estado;
  critico?: boolean; detalle: string; causa?: string; solucion?: string; codigo?: string;
}
export type Nivel = 'sinlectura' | 'ciego' | 'permiso' | 'mejorable' | 'bien';
export interface Resultado {
  dominio: string; url: string; etiqueta: string; nivel: Nivel; titular: string; resumen: string;
  causas: string[]; bien: number; total: number; comprobaciones: Comprobacion[];
}

const AGENTE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 EOSStudio-Test/1.0 (+https://www.eosstudio.es/)';

// Herramientas de cookies que Google reconoce para el modo de consentimiento.
const BANNERS: [RegExp, string][] = [
  [/cookiebot|consent\.cookiebot/i, 'Cookiebot'], [/cookieyes|cookie-law-info/i, 'CookieYes'], [/onetrust|cookielaw\.org|optanon/i, 'OneTrust'],
  [/complianz|cmplz/i, 'Complianz'], [/iubenda/i, 'iubenda'], [/usercentrics/i, 'Usercentrics'], [/didomi/i, 'Didomi'],
  [/cookiefirst/i, 'CookieFirst'], [/axeptio/i, 'Axeptio'], [/termly/i, 'Termly'], [/borlabs/i, 'Borlabs Cookie'],
  [/consentmanager\.net|cmp\.consentmanager/i, 'consentmanager'], [/cookie-script\.com/i, 'Cookie Script'], [/osano/i, 'Osano'],
  [/quantcast\.(mgr|com\/choice)|choice\.quantcast/i, 'Quantcast Choice'], [/sirdata/i, 'Sirdata'], [/klaro/i, 'Klaro'],
  [/tarteaucitron/i, 'tarteaucitron'], [/cookie-notice|cn-cookie/i, 'Cookie Notice'], [/gdpr-cookie-compliance|moove_gdpr/i, 'GDPR Cookie Compliance'],
  [/shopify.*(customer-privacy|consent-tracking)|consent-tracking-api/i, 'el banner de Shopify'], [/fundingchoicesmessages\.google/i, 'el banner de Google (Funding Choices)'],
];
const ANUNCIOS: [RegExp, string][] = [
  [/\bAW-\d{6,12}\b/, 'Google Ads'],
  [/connect\.facebook\.net\/[^"'\s]*fbevents\.js|fbq\(\s*['"]init['"]/, 'Meta (Facebook e Instagram)'],
  [/snap\.licdn\.com|_linkedin_partner_id|px\.ads\.linkedin\.com/, 'LinkedIn'],
  [/analytics\.tiktok\.com|ttq\.load\(/, 'TikTok'],
  [/bat\.bing\.com|\buetq\b/, 'Microsoft Ads'],
  [/googletagservices\.com\/tag\/js\/gpt|doubleclick\.net\/activity|\bDC-\d{6,10}\b/, 'Google Marketing Platform'],
];
const CONVERSION = [
  /gtag\(\s*['"]event['"]\s*,\s*['"](conversion|generate_lead|purchase|sign_up|contact|submit_lead_form|book_appointment|begin_checkout|qualify_lead|close_convert_lead)['"]/,
  /send_to['"]?\s*:\s*['"]AW-\d+\/[\w-]+/, /\bAW-\d+\/[\w-]{6,}/,
  /fbq\(\s*['"]track['"]\s*,\s*['"](Lead|Purchase|Contact|CompleteRegistration|Schedule|SubmitApplication|InitiateCheckout|Subscribe)['"]/,
  /vtp_conversionLabel|vtp_conversionId/,                         // etiqueta de conversión de Google Ads en GTM
  /["'](generate_lead|purchase|form_submit_lead|contact_form|lead_form|submit_lead_form|book_appointment)["']/,
  /lintrk\(\s*['"]track['"]|ttq\.track\(\s*['"](CompletePayment|SubmitForm|Contact|PlaceAnOrder)/,
];

interface Lectura { codigo: string; formularios: number; tel: boolean; whatsapp: boolean; email: boolean; gtm: string[] }
function leer(html: string): Lectura {
  const l: Lectura = { codigo: '', formularios: 0, tel: false, whatsapp: false, email: false, gtm: [] };
  const trozos: string[] = [];
  let enScript = false, form = 0, util = false;
  const p = new Parser({
    onopentag(n, a) {
      if (n === 'script') { enScript = true; if (a.src) trozos.push(` ${a.src} `); }
      if (n === 'iframe' && a.src) trozos.push(` ${a.src} `);
      if (n === 'link' && a.href) trozos.push(` ${a.href} `);
      if (n === 'form') { form++; util = false; }
      if (form && ((n === 'input' && /^(email|tel)$/i.test(a.type ?? '')) || n === 'textarea' || (n === 'input' && /mail|tel|phone|telefono|nombre|name/i.test(a.name ?? '')))) util = true;
      if (n === 'a' && a.href) {
        if (/^tel:/i.test(a.href)) l.tel = true;
        if (/^mailto:/i.test(a.href)) l.email = true;
        if (/wa\.me|api\.whatsapp\.com|whatsapp:\/\//i.test(a.href)) l.whatsapp = true;
      }
      // Clases e ids de los banners que se pintan sin script propio.
      if (/cookie|consent|cmplz|cky-|moove_gdpr|borlabs/i.test(`${a.id ?? ''} ${a.class ?? ''}`)) trozos.push(` ${a.id ?? ''} ${a.class ?? ''} `);
    },
    ontext(t) { if (enScript) trozos.push(t); },
    onclosetag(n) {
      if (n === 'script') enScript = false;
      if (n === 'form') { if (util) l.formularios++; form = Math.max(0, form - 1); }
    },
  }, { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true });
  p.write(html);
  p.end();
  l.codigo = trozos.join('\n');
  l.gtm = [...new Set(l.codigo.match(/\bGTM-[A-Z0-9]{4,10}\b/g) ?? [])].slice(0, 3);
  // Botones de WhatsApp de plugins que no usan enlace.
  if (/joinchat|wa\.me|whatsapp-button|click-to-chat|wp-whatsapp/i.test(l.codigo)) l.whatsapp = true;
  return l;
}

export class ErrorAnalisis extends Error {
  constructor(public codigo: 'no_existe') { super(codigo); }
}
const lista = (x: string[]) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} y ${x.at(-1)}`);

export async function analizar(url: string, pedir: Pedir = crearPedir()): Promise<Resultado> {
  let r: Respuesta | null = null;
  let error = '';
  try { r = await pedir(url, { plazo: 10_000, max: 3_000_000, agente: AGENTE }); } catch (e) {
    error = e instanceof ErrorRed ? e.codigo : 'conexion';
    if (error === 'dns' || error === 'privada' || error === 'url') throw new ErrorAnalisis('no_existe');
  }
  const final = r?.url ?? url;
  const dominio = new URL(final).hostname.replace(/^www\./, '');
  const c: Comprobacion[] = [];
  const pon = (x: Comprobacion) => { if (x.estado === 'ok' || x.estado === 'nc') { delete x.causa; delete x.solucion; delete x.codigo; } c.push(x); };
  const base = { dominio, url: final, etiqueta: dominio };

  const leida = !!r && r.estado >= 200 && r.estado < 300 && /html|^$/.test(r.cabeceras['content-type'] ?? '');
  if (!leida) {
    pon({
      id: 'responde', bloque: 'medir', titulo: 'La página carga', critico: true, estado: 'fallo',
      detalle: r ? `La página ha contestado con un código ${r.estado} en lugar de mostrarse.` : error === 'tiempo' ? 'La página no ha terminado de cargar en 10 segundos.' : 'No hemos podido conectar con la web.',
      causa: 'Si es la página a la que llevan tus anuncios, estás pagando visitas que no llegan.',
      solucion: 'Ábrela en el móvil con datos y en una ventana de incógnito. Si carga, puede ser un cortafuegos que frena las visitas automáticas: confirma con tu hosting que no frena a Google.',
    });
    return { ...base, comprobaciones: c, ...veredicto(c) };
  }

  const l = leer(r!.cuerpo);
  // Los contenedores de Tag Manager son públicos: lo que llevan dentro también cuenta.
  const contenedores = (await Promise.all(l.gtm.map((id) => pedir(`https://www.googletagmanager.com/gtm.js?id=${id}`, { plazo: 6000, max: 2_500_000, agente: AGENTE }).catch(() => null))))
    .map((x) => (x && x.estado === 200 ? x.cuerpo : ''));
  const leidos = contenedores.filter(Boolean).length;
  const todo = `${l.codigo}\n${contenedores.join('\n')}`;

  // ── Medir ──
  const ga4 = [...new Set(todo.match(/\bG-[A-Z0-9]{6,12}\b/g) ?? [])];
  const ua = /\bUA-\d{4,10}-\d{1,4}\b/.test(todo);
  const gtmTxt = l.gtm.length ? ` (a través de Google Tag Manager${leidos < l.gtm.length ? ', que no hemos podido leer entero' : ''})` : '';
  pon({
    id: 'analitica', bloque: 'medir', titulo: 'Google Analytics 4', critico: true,
    estado: ga4.length ? 'ok' : l.gtm.length && leidos < l.gtm.length ? 'nc' : 'fallo',
    detalle: ga4.length ? `Tienes Google Analytics 4${gtmTxt}.`
      : l.gtm.length && leidos < l.gtm.length ? 'Tienes Google Tag Manager, pero no hemos podido leer su contenido.'
      : ua ? 'Solo tienes el Google Analytics antiguo (Universal Analytics), que dejó de recoger datos en 2023.'
      : 'No hemos encontrado Google Analytics en la página.',
    causa: 'Sin analítica no sabes de dónde vienen tus visitas ni cuáles acaban en contacto o venta.',
    solucion: 'Crea una propiedad de Google Analytics 4 y añade su etiqueta a todas las páginas, mejor desde Google Tag Manager. Si usas WordPress, Site Kit de Google lo hace en unos minutos.',
  });
  const plataformas = ANUNCIOS.filter(([re]) => re.test(todo)).map(([, n]) => n);
  pon({
    id: 'anuncios', bloque: 'medir', titulo: 'Etiquetas de tus plataformas de anuncios',
    estado: plataformas.length ? 'ok' : 'aviso',
    detalle: plataformas.length ? `Tienes la etiqueta de ${lista(plataformas)}.` : 'No hemos visto la etiqueta de ninguna plataforma de anuncios (Google Ads, Meta, LinkedIn, TikTok…).',
    causa: 'Si haces campañas, la plataforma no sabe qué clics acaban en contacto: optimiza a ciegas y no puede volver a mostrar tus anuncios a quien ya te visitó.',
    solucion: 'Si inviertes en Google Ads, Meta o LinkedIn, instala su etiqueta (mejor desde Google Tag Manager) y conéctala a tus conversiones. Si no haces campañas, puedes ignorar este punto.',
  });
  const conversiones = CONVERSION.some((re) => re.test(todo));
  const algo = ga4.length > 0 || plataformas.length > 0;
  pon({
    id: 'conversiones', bloque: 'medir', titulo: 'Conversiones configuradas',
    estado: !algo ? 'nc' : conversiones ? 'ok' : 'aviso',
    detalle: !algo ? 'Sin etiquetas de medición no hay conversiones que buscar.'
      : conversiones ? 'Hemos visto en el código eventos de conversión (contacto, compra o similar).'
      : 'No hemos visto en el código ningún evento de conversión: contacto, solicitud de presupuesto o compra.',
    causa: 'Puede que estén configuradas dentro de Google Analytics o de las plataformas, que no se ve desde fuera. Si no lo están, tus campañas optimizan para conseguir clics, no clientes.',
    solucion: 'Define qué es un resultado para ti (formulario enviado, clic en WhatsApp, llamada, compra), mídelo como evento y márcalo como conversión en GA4 y en cada plataforma de anuncios.',
  });

  // ── Permiso ──
  const banner = BANNERS.find(([re]) => re.test(todo))?.[1];
  const consentDefault = /gtag\(\s*['"]consent['"]\s*,\s*['"]default['"]/.test(l.codigo) || /['"]consent['"]\s*,\s*['"]default['"]/.test(l.codigo);
  const propio = consentDefault && !banner;
  const v2 = /ad_user_data/.test(l.codigo) && /ad_personalization/.test(l.codigo);
  pon({
    id: 'banner', bloque: 'permiso', titulo: 'Banner de cookies',
    estado: !algo ? 'nc' : banner || propio ? 'ok' : 'aviso',
    detalle: !algo ? 'Sin etiquetas de medición ni de anuncios, no hace falta pedir permiso para ellas.'
      : banner ? `Usas ${banner} para pedir permiso.` : propio ? 'Tienes un banner propio que avisa a Google del permiso.'
      : 'No hemos reconocido ninguna herramienta de cookies conocida.',
    causa: 'Si usas analítica o anuncios, tienes que pedir permiso antes de medir. Si tienes un banner hecho a mano, puede que no le diga a Google qué ha elegido cada visitante.',
    solucion: 'Usa una herramienta de cookies certificada por Google (Cookiebot, CookieYes, Complianz, iubenda…) o, si el banner es propio, haz que envíe el consentimiento a Google con el modo de consentimiento.',
  });
  pon({
    id: 'consentv2', bloque: 'permiso', titulo: 'Modo de consentimiento v2 de Google', critico: !!algo && !banner && !consentDefault,
    estado: !algo ? 'nc' : v2 ? 'ok' : banner ? 'nc' : consentDefault ? 'aviso' : 'fallo',
    detalle: !algo ? 'No aplica: no hay etiquetas de Google ni de anuncios.'
      : v2 ? 'Tu web le dice a Google si cada visitante acepta o rechaza, con los dos permisos nuevos (ad_user_data y ad_personalization).'
      : banner ? `${banner} lo admite, pero desde fuera no se ve si lo tienes activado. Compruébalo en su panel o con Tag Assistant.`
      : consentDefault ? 'Tu web avisa a Google del consentimiento, pero sin los dos permisos que se exigen desde 2024 (ad_user_data y ad_personalization).'
      : 'Tu web no le dice a Google si cada visitante ha aceptado las cookies.',
    causa: 'Desde marzo de 2024, Google exige el modo de consentimiento v2 para medir conversiones y crear audiencias con visitas de Europa. Sin él, tus campañas pierden datos y remarketing.',
    solucion: 'Activa el modo de consentimiento v2 en tu herramienta de cookies (en Cookiebot, CookieYes o Complianz es una casilla) o añade este código antes de cualquier etiqueta de Google y actualízalo cuando el visitante elija.',
    codigo: `<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('consent', 'default', {\n    ad_storage: 'denied', ad_user_data: 'denied',\n    ad_personalization: 'denied', analytics_storage: 'denied',\n    wait_for_update: 500\n  });\n</script>`,
  });

  // ── Contacto ──
  const vias = [l.formularios ? (l.formularios > 1 ? `${l.formularios} formularios` : 'un formulario') : '', l.whatsapp ? 'WhatsApp' : '', l.tel ? 'teléfono con un toque' : '', l.email ? 'correo' : ''].filter(Boolean);
  pon({
    id: 'contacto', bloque: 'contacto', titulo: 'Formas de contacto medibles',
    estado: l.formularios || l.whatsapp || l.tel ? 'ok' : 'aviso',
    detalle: vias.length ? `En la página hay ${lista(vias)}.` : 'No hemos visto en la página un formulario, un botón de WhatsApp ni un teléfono que se pueda pulsar.',
    causa: 'Si la visita no tiene un siguiente paso claro, no hay nada que medir como resultado, y la campaña no tiene a qué apuntar.',
    solucion: 'Pon en la página a la que llevan tus anuncios un formulario corto, un botón de WhatsApp y un teléfono que se marque al pulsarlo. Mide cada uno como conversión.',
  });

  return { ...base, comprobaciones: c, ...veredicto(c) };
}

function veredicto(c: Comprobacion[]) {
  const mal = c.filter((x) => x.estado === 'fallo' || x.estado === 'aviso');
  const ORDEN = ['responde', 'analitica', 'consentv2', 'conversiones', 'anuncios', 'banner', 'contacto'];
  const peso = (x: Comprobacion) => (x.estado === 'fallo' ? 0 : 100) + ORDEN.indexOf(x.id);
  const causas = [...mal].sort((a, b) => peso(a) - peso(b)).slice(0, 3).map((x) => x.id);
  const medidas = c.filter((x) => x.estado !== 'nc');
  const base = { causas, bien: medidas.filter((x) => x.estado === 'ok').length, total: medidas.length };
  const falla = (id: string) => c.some((x) => x.id === id && x.estado === 'fallo');
  if (falla('responde')) return { ...base, nivel: 'sinlectura' as const, titular: 'No hemos podido abrir la página',
    resumen: 'La web no nos ha dejado entrar. Si es la página de tus anuncios, merece la pena comprobar que tus clientes y Google sí llegan.' };
  if (falla('analitica')) return { ...base, nivel: 'ciego' as const, titular: 'Estás invirtiendo a ciegas',
    resumen: 'No hemos encontrado analítica en la página. Sin ella no sabes qué canal te trae clientes ni qué parte de tu inversión funciona.' };
  if (falla('consentv2')) return { ...base, nivel: 'permiso' as const, titular: 'Mides, pero sin el permiso que exige Google',
    resumen: 'Tu web usa etiquetas de medición o anuncios sin decirle a Google si el visitante ha aceptado. Desde 2024 eso te hace perder conversiones y audiencias en Europa.' };
  if (mal.length >= 2) return { ...base, nivel: 'mejorable' as const, titular: 'Mides, pero se te escapan datos',
    resumen: 'La base está, pero hay huecos: tus campañas no reciben toda la información que necesitan para traerte clientes en lugar de clics.' };
  return { ...base, nivel: 'bien' as const, titular: mal.length ? 'Tu medición está casi completa' : 'Tu medición tiene buena base',
    resumen: 'Lo que se ve desde fuera está bien. Queda comprobar por dentro que cada conversión se cuenta una sola vez y que llega a tus plataformas de anuncios.' };
}
