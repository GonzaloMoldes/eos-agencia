// Test «¿Por qué mi marca no aparece en la IA?»: comprobaciones que se pueden
// verificar desde fuera, sin preguntar a ninguna IA. Solo se afirma lo que se ha
// visto; lo que no se puede saber así se dice en pantalla (ver TestVisibilidad.astro).
//
// Fuentes de los criterios (revisadas el 10/12/2026):
//   OpenAI       https://developers.openai.com/api/docs/bots
//   Anthropic    https://support.claude.com/en/articles/8896518
//   Perplexity   https://docs.perplexity.ai/guides/bots
//   Google       https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
//   JavaScript   https://vercel.com/blog/the-rise-of-the-ai-crawler
import { crearPedir, ErrorRed, type Pedir, type Respuesta } from './red';
import { leerRobots, permitido } from './robots';
import { leerPagina, sinTildes, tipos, type Pagina } from './pagina';
import type { Bloque } from './bloques';

export type Estado = 'ok' | 'aviso' | 'fallo' | 'nc';   // nc = no se ha podido comprobar
export interface Comprobacion {
  id: string; bloque: Bloque; titulo: string; estado: Estado;
  critico?: boolean;    // si falla, la IA no llega al contenido
  detalle: string;      // qué hemos visto
  causa?: string;       // por qué importa (si no está bien)
  solucion?: string;    // cómo arreglarlo: solo va en el informe por correo
  codigo?: string;
}
export type Nivel = 'cerrada' | 'vacia' | 'sinlectura' | 'mejorable' | 'bien';
export interface Resultado {
  dominio: string; url: string; marca: string; nivel: Nivel;
  titular: string; resumen: string;
  causas: string[];     // ids, de más a menos importante
  bien: number; total: number;
  comprobaciones: Comprobacion[];
}

// Bots de los que depende salir citado hoy. ChatGPT-User y Perplexity-User no
// están: entran a petición de una persona y pueden no seguir robots.txt.
const BUSQUEDA: [bot: string, ia: string][] = [
  ['OAI-SearchBot', 'ChatGPT'], ['Claude-SearchBot', 'Claude'], ['PerplexityBot', 'Perplexity'],
  ['Googlebot', 'Google y sus respuestas con IA'], ['Bingbot', 'Bing y Copilot'],
];
const ENTRENAMIENTO: [string, string][] = [
  ['GPTBot', 'ChatGPT'], ['ClaudeBot', 'Claude'], ['Google-Extended', 'Gemini'], ['CCBot', 'Common Crawl'],
];
const lista = (x: string[]) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} ${/^h?i/i.test(x.at(-1)!) ? 'e' : 'y'} ${x.at(-1)}`);
const corta = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export class ErrorAnalisis extends Error {
  constructor(public codigo: 'no_existe') { super(codigo); }
}

export async function analizar(inicio: string, pedir: Pedir = crearPedir()): Promise<Resultado> {
  // ── 1. Portada ──
  let portada: Respuesta | null = null;
  let error = '';
  let sinHttps = false;
  try {
    portada = await pedir(inicio, { plazo: 9000 });
  } catch (e) {
    error = e instanceof ErrorRed ? e.codigo : 'conexion';
    if (error === 'dns' || error === 'privada' || error === 'url') throw new ErrorAnalisis('no_existe');
    if (error === 'tls' || error === 'conexion') {
      try { portada = await pedir(inicio.replace('https:', 'http:'), { plazo: 5000 }); sinHttps = true; error = ''; } catch { /* se queda sin lectura */ }
    }
  }
  const url = portada?.url ?? inicio;
  const u = new URL(url);
  const raiz = u.origin;
  const dominio = u.hostname.replace(/^www\./, '');
  const leida = !!portada && portada.estado >= 200 && portada.estado < 300 && /html|^$/.test(portada.cabeceras['content-type'] ?? '');

  // ── 2. Lo demás, en paralelo ──
  const intenta = (x: string, o = {}) => pedir(x, { plazo: 5000, max: 600_000, ...o }).catch(() => null);
  const comoBot = (bot: string) => intenta(url, { soloEstado: true, agente: `Mozilla/5.0 (compatible; EOSStudio-Test/1.0; comprobando el acceso de ${bot}; +https://www.eosstudio.es/)` });
  const PUERTA = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot'];
  const [resRobots, resMapa, ...puertas] = await Promise.all([
    intenta(`${raiz}/robots.txt`), intenta(`${raiz}/sitemap.xml`), ...(leida ? PUERTA.map(comoBot) : []),
  ]);

  const c: Comprobacion[] = [];
  let vacia = false;   // portada sin texto: lo que no se ve en ella no se puede dar por ausente
  const pon = (x: Comprobacion) => {
    if (vacia && x.estado !== 'ok') Object.assign(x, { estado: 'nc', detalle: 'No se puede saber: la portada llega casi vacía.' });
    if (x.estado === 'ok' || x.estado === 'nc') { delete x.causa; delete x.solucion; delete x.codigo; }
    c.push(x);
  };

  // ── Acceso ──
  pon({
    id: 'responde', bloque: 'acceso', titulo: 'Respuesta del servidor', critico: true,
    estado: leida ? (sinHttps ? 'aviso' : 'ok') : 'fallo',
    detalle: leida ? (sinHttps ? 'La portada carga, pero no con conexión segura (https).' : 'La portada carga y usa conexión segura.')
      : portada ? `La portada ha contestado a nuestra visita automática con un código ${portada.estado} en lugar de mostrar la página.`
      : error === 'tiempo' ? 'La portada no ha terminado de cargar en 9 segundos.' : error === 'redirecciones' ? 'La portada redirige en bucle y no llega a ninguna página.' : 'No hemos podido conectar con la web.',
    causa: leida ? 'Una web sin https da menos confianza a personas y buscadores.' : 'Si tu servidor rechaza las visitas automáticas, los bots de la IA pueden encontrarse lo mismo.',
    solucion: leida ? 'Activa un certificado SSL en tu hosting (suele ser gratis) y redirige todo http a https.'
      : 'Pide a quien lleve tu hosting que revise el cortafuegos (Cloudflare, Wordfence, el del propio hosting) y sus registros: hay que comprobar qué código reciben OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot y Bingbot. Deben recibir un 200.',
  });

  const robots = resRobots && resRobots.estado === 200 && !/^\s*</.test(resRobots.cuerpo) ? leerRobots(resRobots.cuerpo) : null;
  // Un 404 es «no hay robots.txt»; un 403 o un 500 no dice nada: no se puede saber.
  const robotsCae = !resRobots || (resRobots.estado >= 400 && ![404, 410].includes(resRobots.estado));
  const ruta = u.pathname;
  const cerradas = robots ? BUSQUEDA.filter(([b]) => !permitido(robots, b, ruta)) : [];
  const entrenaNo = robots ? ENTRENAMIENTO.filter(([b]) => !permitido(robots, b, ruta)) : [];
  const abrir = (x: [string, string][]) => x.map(([b]) => `User-agent: ${b}\nAllow: /`).join('\n\n');
  pon({
    id: 'robots', bloque: 'acceso', titulo: 'Permisos para los buscadores con IA (robots.txt)', critico: true,
    estado: robotsCae ? 'nc' : cerradas.length ? 'fallo' : 'ok',
    detalle: robotsCae ? 'No hemos podido leer tu robots.txt.' : cerradas.length ? `Tu robots.txt bloquea a ${lista(cerradas.map(([b]) => b))}.` : robots ? 'No bloquea a ninguno de los cinco que miramos: ChatGPT, Claude, Perplexity, Google y Bing.' : 'No tienes robots.txt, así que no hay nada bloqueado.',
    causa: `Es la forma de pedir que no lean tu web, y ${lista(cerradas.map(([, ia]) => ia))} ${cerradas.length > 1 ? 'dicen' : 'dice'} respetarla.`,
    solucion: 'Edita el archivo robots.txt (en WordPress, desde tu plugin de SEO) y quita las líneas «Disallow» que afectan a estos bots, o añade este bloque. Si usas Cloudflare, mira también si está activada la opción de bloquear bots de IA: puede escribir esas líneas por su cuenta.',
    codigo: abrir(cerradas),
  });
  pon({
    id: 'entrenamiento', bloque: 'acceso', titulo: 'Permisos para entrenar modelos (robots.txt)',
    estado: robotsCae ? 'nc' : entrenaNo.length ? 'aviso' : 'ok',
    detalle: robotsCae ? 'No hemos podido leer tu robots.txt.' : entrenaNo.length ? `Tu robots.txt bloquea a ${lista(entrenaNo.map(([b]) => b))}.` : 'No bloquea a GPTBot, ClaudeBot, Google-Extended ni CCBot.',
    causa: 'Los próximos modelos no aprenderán de tu web. Puede ser una decisión consciente: lo importante es que no sea un despiste.',
    solucion: 'Bloquear el entrenamiento es legítimo y no te saca de las búsquedas de la IA. Si lo que quieres es que te conozcan, permite estos bots:',
    codigo: abrir(entrenaNo),
  });

  if (leida) {
    const rechaza = PUERTA.filter((_, i) => (puertas[i]?.estado ?? 0) >= 400);
    const sinDato = puertas.every((r) => !r);
    pon({
      id: 'cortafuegos', bloque: 'acceso', titulo: 'Cortafuegos y bots de IA',
      estado: sinDato ? 'nc' : rechaza.length ? 'fallo' : 'ok',
      detalle: sinDato ? 'El servidor no ha contestado a estas pruebas.' : rechaza.length ? `Una visita normal entra, pero una que menciona a ${lista(rechaza)} recibe un error ${puertas[PUERTA.indexOf(rechaza[0])]!.estado}.` : 'Una visita que menciona a GPTBot, OAI-SearchBot, ClaudeBot o PerplexityBot entra sin problemas.',
      causa: 'Todo apunta a un cortafuegos que corta el paso a los bots de IA aunque tu robots.txt diga otra cosa.',
      solucion: 'Revisa las reglas de bots de Cloudflare, de tu plugin de seguridad o de tu hosting y permite los bots de búsqueda con IA. Confírmalo en los registros del servidor: algunos cortafuegos solo frenan a quien se hace pasar por el bot y dejan entrar al auténtico.',
    });
  }

  const p: Pagina | null = leida ? leerPagina(portada!.cuerpo) : null;
  let marca = dominio;
  if (p) {
    // Directivas robots: las generales y las dirigidas a un buscador concreto.
    const xrobots = (portada!.cabeceras['x-robots-tag'] ?? '').toLowerCase();
    // «otrobot: noindex» solo afecta a ese bot: se descarta si no es Google o Bing.
    const dirigida = /(?:^|,)\s*([a-z][\w-]*)\s*:/g;
    const ajena = [...xrobots.matchAll(dirigida)].some(([, b]) => !['googlebot', 'bingbot', 'max-snippet', 'max-image-preview', 'max-video-preview', 'unavailable_after'].includes(b));
    const generales = [...p.metas.filter((m) => ['robots', 'googlebot', 'bingbot'].includes(m.nombre)).map((m) => m.valor), ajena ? '' : xrobots].join(',');
    const noindex = /\b(noindex|none)\b/.test(generales);
    const fragmentos = [...generales.matchAll(/max-snippet\s*:\s*(-?\d+)/g)].map((m) => Number(m[1])).filter((n) => n >= 0);
    const tope = /\bnosnippet\b/.test(generales) ? 0 : fragmentos.length ? Math.min(...fragmentos) : null;
    pon({
      id: 'indexable', bloque: 'acceso', titulo: 'Indexación de la portada', critico: true,
      estado: noindex ? 'fallo' : 'ok',
      detalle: noindex ? 'La portada lleva la orden «noindex»: pide a los buscadores que no la muestren.' : 'No hay ninguna orden «noindex».',
      causa: 'Muchas respuestas de la IA salen de un buscador. Si tu portada no está en él, no puede citarte.',
      solucion: 'Quita «noindex» de la etiqueta meta robots o de la cabecera X-Robots-Tag. En WordPress: Ajustes → Lectura → desmarca «Disuadir a los motores de búsqueda».',
    });
    pon({
      id: 'fragmento', bloque: 'acceso', titulo: 'Permiso para citar tus textos', critico: tope === 0,
      estado: tope === 0 ? 'fallo' : tope !== null && tope < 300 ? 'aviso' : 'ok',
      detalle: tope === 0 ? 'Tu web prohíbe a los buscadores mostrar fragmentos de texto.' : tope !== null && tope < 300 ? `Tu web limita a ${tope} caracteres el texto que se puede mostrar.` : 'No limitas el texto que se puede mostrar.',
      causa: 'Google aplica ese mismo límite a lo que puede usar en sus respuestas con IA.',
      solucion: 'Cambia la etiqueta meta robots por esta. En los plugins de SEO suele estar en los ajustes avanzados.',
      codigo: '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">',
    });
    const haySitemap = !!robots?.sitemaps.length || (resMapa?.estado === 200 && /<(urlset|sitemapindex)[\s>]/i.test(resMapa.cuerpo));
    pon({
      id: 'sitemap', bloque: 'acceso', titulo: 'Mapa del sitio',
      estado: haySitemap ? 'ok' : 'aviso',
      detalle: haySitemap ? 'Tienes un sitemap que los buscadores pueden encontrar.' : 'No hemos encontrado tu mapa del sitio (sitemap) ni en robots.txt ni en /sitemap.xml.',
      causa: 'Sin él, los buscadores tardan más en descubrir tus páginas nuevas.',
      solucion: 'Genera un sitemap (casi cualquier gestor web o plugin de SEO lo hace), indícalo en robots.txt con la línea de abajo y envíalo en Google Search Console y en Bing Webmaster Tools.',
      codigo: `Sitemap: ${raiz}/sitemap.xml`,
    });

    // ── Claridad ──
    const org = p.schema.find((o) => {
      const t = tipos(o);
      if (t.some((x) => /^(Organization|Corporation|LocalBusiness|ProfessionalService|OnlineBusiness|OnlineStore|Store|NGO|EducationalOrganization|MedicalOrganization|GovernmentOrganization|NewsMediaOrganization)$/.test(x))) return true;
      // Los subtipos de negocio son cientos (Dentist, Restaurant…): se reconocen por sus datos.
      return !t.some((x) => /^(Person|Product|Offer|WebSite|WebPage|Event|Place|PostalAddress|ContactPoint|Article|BlogPosting)$/.test(x)) && !!o.name && !!(o.address || o.telephone);
    });
    const conNombre = p.schema.find((o) => o === org && typeof o.name === 'string' && o.name) ?? p.schema.find((o) => typeof o.name === 'string' && tipos(o).some((t) => /Organization|LocalBusiness|WebSite/.test(t)));
    // Sin el eslogan que algunas webs pegan al nombre («Marca | Desde 1906»).
    marca = corta((String(conNombre?.name ?? '').trim() || p.nombreSitio || dominio).split(/\s+[|·–—-]\s+/)[0], 60);

    pon({
      id: 'texto', bloque: 'claridad', titulo: 'Texto legible sin JavaScript', critico: true,
      estado: p.palabras < 50 ? 'fallo' : p.palabras < 200 ? 'aviso' : 'ok',
      detalle: p.palabras < 50 ? `Sin ejecutar JavaScript, en tu portada solo se leen ${p.palabras} palabras.` : `Sin ejecutar JavaScript, en tu portada se leen ${p.palabras} palabras${p.palabras < 200 ? ': es poco texto' : ''}.`,
      causa: p.palabras < 50 ? 'Los bots de ChatGPT, Claude y Perplexity no suelen ejecutar JavaScript: para ellos tu portada está casi en blanco.' : 'Con tan poco texto es difícil entender qué haces y para quién.',
      solucion: p.palabras < 50 ? 'Pide a quien desarrolle tu web que el contenido principal llegue ya escrito en el HTML (renderizado en servidor o páginas estáticas). Para comprobarlo: abre tu web, pulsa Ctrl+U y busca una frase de la portada; si no está, la IA tampoco la ve.'
        : 'Añade a la portada dos o tres párrafos que digan qué haces, para quién, dónde y qué te diferencia, en texto y no dentro de imágenes.',
    });
    const t = sinTildes(p.titulo);
    const generico = !p.titulo || /^(inicio|home|portada|pagina de inicio|bienvenid[oa]s?|index|welcome)\b.{0,3}$/.test(t) || p.titulo.length < 12 || /^(inicio|home)\s*[-|–—·:]/.test(t);
    pon({
      id: 'titulo', bloque: 'claridad', titulo: 'Título de la portada',
      estado: !p.titulo ? 'fallo' : generico ? 'aviso' : 'ok',
      detalle: p.titulo ? `Tu título es «${corta(p.titulo)}».` : 'La portada no tiene título.',
      causa: 'El título es lo primero que se lee de tu web. Si no dice qué haces, la IA tiene que adivinarlo.',
      solucion: 'Escribe un título de 50 a 60 caracteres con lo que haces, dónde y tu marca. Por ejemplo: «Reformas integrales en Vigo | Nombre de tu empresa».',
    });
    pon({
      id: 'descripcion', bloque: 'claridad', titulo: 'Descripción de la portada',
      estado: p.descripcion.length >= 50 ? 'ok' : 'aviso',
      detalle: p.descripcion ? `Tu descripción es «${corta(p.descripcion, 110)}».` : 'La portada no tiene meta descripción.',
      causa: 'Pierdes la ocasión de resumir tu empresa con tus propias palabras.',
      solucion: 'Añade una meta descripción de unos 150 caracteres: qué ofreces, a quién y en qué zona. Usa la misma frase en tu ficha de Google y en LinkedIn.',
    });
    vacia = p.palabras < 50;
    pon({
      id: 'h1', bloque: 'claridad', titulo: 'Titular principal',
      estado: p.h1.length ? 'ok' : 'aviso',
      detalle: p.h1.length ? `Tu titular es «${corta(p.h1[0])}».` : 'La portada no tiene un titular principal (H1) con texto.',
      causa: 'Falta la frase que deja claro de qué va la página.',
      solucion: 'Pon un solo H1 en texto (no como imagen) que diga qué haces y para quién.',
    });
    pon({
      id: 'schema', bloque: 'claridad', titulo: 'Datos estructurados de empresa',
      estado: org ? 'ok' : 'aviso',
      detalle: org ? `Hemos encontrado una ficha de tipo ${corta(tipos(org).join(', '), 60)}.` : 'No hay ninguna ficha de empresa (Organization o LocalBusiness) en el código de la portada.',
      causa: 'Son opcionales, pero dicen sin ambigüedad cómo te llamas, qué eres y cuáles son tus perfiles oficiales.',
      solucion: 'Completa esta ficha y pégala en el código de la portada. Si tienes local, cambia Organization por LocalBusiness y añade la dirección.',
      codigo: `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: marca, url: `${raiz}/`, description: 'Qué haces, para quién y dónde, en una frase', telephone: '+34 …', sameAs: ['https://www.linkedin.com/company/…', 'https://www.instagram.com/…'] }, null, 2).replace(/</g, '\\u003c')}\n</script>`,
    });

    // ── Confianza ──
    const hay = (re: RegExp) => p.enlaces.some((e) => re.test(sinTildes(`${e.texto} `)) || re.test(sinTildes(ultimoTramo(e.href, url))));
    const sobre = hay(/\b(sobre[ -](nosotr|mi\b|la empresa)|quienes?[ -]somos|quien[ -]soy|nosotr[oa]s|conocenos|la[ -]empresa|empresa\b|nuestra[ -]historia|nuestro[ -]equipo|equipo\b|about|acerca[ -]de)/);
    pon({
      id: 'quienes', bloque: 'confianza', titulo: 'Quién hay detrás',
      estado: sobre ? 'ok' : 'aviso',
      detalle: sobre ? 'La portada enlaza a una página sobre la empresa o el equipo.' : 'No hemos visto en la portada un enlace a «Quiénes somos» o similar.',
      causa: 'Nadie recomienda a quien no sabe quién es, y la IA tampoco.',
      solucion: 'Crea una página «Quiénes somos» con nombres y apellidos, años de experiencia, zona de trabajo y enlaces a los perfiles del equipo. Enlázala desde el menú.',
    });
    const directo = p.enlaces.some((e) => /^(tel|mailto):|wa\.me|api\.whatsapp/i.test(e.href)) || /[\w.+-]{1,60}@[\w-]{1,60}\.[a-z]{2,10}/i.test(p.texto) || /(?:\+34[ .]?)?[6789]\d{2}[ .]?\d{2,3}[ .]?\d{2,3}[ .]?\d{0,2}/.test(p.texto);
    const contacto = directo || hay(/\bconta(cto|ctar|ctanos|ct)\b/);
    pon({
      id: 'contacto', bloque: 'confianza', titulo: 'Datos de contacto',
      estado: contacto ? 'ok' : 'aviso',
      detalle: contacto ? (directo ? 'La portada muestra un teléfono, un correo o WhatsApp.' : 'La portada enlaza a una página de contacto.') : 'No hemos encontrado teléfono, correo ni página de contacto en la portada.',
      causa: 'Es la señal más básica de que detrás hay una empresa real.',
      solucion: 'Pon teléfono, correo y dirección en el pie de todas las páginas, escritos igual que en tu ficha de Google.',
    });
    const redes = new Map<string, string>([['linkedin.com', 'LinkedIn'], ['instagram.com', 'Instagram'], ['facebook.com', 'Facebook'], ['youtube.com', 'YouTube'], ['tiktok.com', 'TikTok'], ['x.com', 'X'], ['twitter.com', 'X'], ['g.page', 'Google'], ['maps.app.goo.gl', 'Google Maps'], ['wikipedia.org', 'Wikipedia'], ['wikidata.org', 'Wikidata']]);
    const iguales = p.schema.flatMap((o) => [o.sameAs].flat()).filter((s): s is string => typeof s === 'string');
    const perfiles = new Set<string>();
    for (const h of [...p.enlaces.map((e) => e.href), ...iguales]) {
      if (/\/(sharer|share|intent)\b|shareArticle/i.test(h)) continue;   // botones de compartir
      try {
        const x = new URL(h, url);
        const host = x.hostname.replace(/^(www|m|[a-z]{2}|[a-z]{2}-[a-z]{2})\./, '');
        const red = redes.get(host) ?? (/^(maps\.)?google\./.test(host) && `${host}${x.pathname}`.includes('maps') ? 'Google Maps' : undefined);
        if (red) perfiles.add(red);
      } catch { /* enlace mal escrito */ }
    }
    pon({
      id: 'perfiles', bloque: 'confianza', titulo: 'Perfiles oficiales',
      estado: perfiles.size ? 'ok' : 'aviso',
      detalle: perfiles.size ? `Desde la portada se llega a ${lista([...perfiles])}.` : 'La portada no enlaza a ningún perfil tuyo en otras webs.',
      causa: 'La IA contrasta fuentes. Sin enlaces a tus perfiles, le cuesta saber cuáles son tuyos.',
      solucion: 'Enlaza desde el pie tus perfiles activos (al menos LinkedIn o la ficha de Google) y añádelos al campo sameAs de los datos estructurados. Nombre y descripción, iguales en todas partes.',
    });

    // ── Respuestas ──
    const faq = p.schema.some((o) => tipos(o).some((x) => /^(FAQPage|QAPage|Question)$/.test(x))) || p.encabezados.filter((h) => h.includes('?')).length >= 2 || hay(/\b(preguntas[ -]frecuentes|faqs?)\b/);
    pon({
      id: 'faq', bloque: 'respuestas', titulo: 'Preguntas de tus clientes',
      estado: faq ? 'ok' : 'aviso',
      detalle: faq ? 'Hemos encontrado preguntas y respuestas, o un enlace a ellas.' : 'No hemos visto preguntas frecuentes en la portada ni un enlace a ellas.',
      causa: 'A la IA se le hacen preguntas, y cita a quien ya las tiene contestadas.',
      solucion: 'Apunta las diez preguntas que más te hacen por teléfono o correo y contéstalas en la web: la pregunta como titular, la respuesta directa en la primera frase y el detalle después. Incluye las de precio y plazos.',
    });
    const blog = hay(/\b(blog|noticias|actualidad|guias?|recursos|articulos|consejos|casos[ -]de[ -]exito|proyectos|trabajos)\b/);
    pon({
      id: 'contenido', bloque: 'respuestas', titulo: 'Contenido propio',
      estado: blog ? 'ok' : 'aviso',
      detalle: blog ? 'La portada enlaza a un blog, guías, proyectos o casos.' : 'No hemos visto un enlace a blog, guías, proyectos o casos.',
      causa: 'Si solo tienes páginas de venta, hay poco que citar.',
      solucion: 'Publica pocas piezas con información que solo tú tienes: precios orientativos, comparativas, proyectos con cifras, errores habituales de tu sector. Firmadas con nombre y apellidos.',
    });
  }

  return { dominio, url, marca, comprobaciones: c, ...veredicto(c, cerradas.map(([, ia]) => ia)) };
}

function ultimoTramo(href: string, base: string): string {
  try { const x = new URL(href, base); return x.hostname.replace(/^www\./, '') === new URL(base).hostname.replace(/^www\./, '') ? ` ${decodeURIComponent(x.pathname).replace(/[/_]/g, ' ')} ` : ''; } catch { return ''; }
}

function veredicto(c: Comprobacion[], cerradas: string[]) {
  const mal = c.filter((x) => x.estado === 'fallo' || x.estado === 'aviso');
  const peso = (x: Comprobacion) => (x.estado === 'fallo' ? (x.critico ? 0 : 1) : ['entrenamiento', 'sitemap', 'descripcion'].includes(x.id) ? 3 : 2);
  // «sort» es estable: a igual peso se respeta el orden de las comprobaciones.
  const causas = [...mal].sort((a, b) => peso(a) - peso(b)).slice(0, 3).map((x) => x.id);
  const medidas = c.filter((x) => x.estado !== 'nc');
  const base = { causas, bien: medidas.filter((x) => x.estado === 'ok').length, total: medidas.length };
  const falla = (id: string) => c.some((x) => x.id === id && x.estado === 'fallo');

  if (falla('robots') || falla('indexable') || falla('fragmento')) {
    const parcial = falla('robots') && !falla('indexable') && !falla('fragmento') && cerradas.length < BUSQUEDA.length;
    return { ...base, nivel: 'cerrada' as const, titular: parcial ? `Le has cerrado la puerta a ${lista(cerradas)}` : 'Tu web le cierra la puerta a la IA',
      resumen: 'Hay una orden en tu web que impide leerla o citarla. Suele ser un ajuste olvidado y se arregla rápido, pero mientras siga ahí lo demás cuenta poco.' };
  }
  if (falla('responde')) return { ...base, nivel: 'sinlectura' as const, titular: 'No hemos podido entrar en tu web',
    resumen: 'Puede que tu servidor rechace las visitas automáticas. Si a los bots de la IA les pasa lo mismo que a nosotros, ahí está el motivo: conviene confirmarlo en los registros del servidor.' };
  if (falla('texto')) return { ...base, nivel: 'vacia' as const, titular: 'La IA entra en tu web, pero la ve casi vacía',
    resumen: 'Tu contenido aparece cuando el navegador ejecuta JavaScript, y la mayoría de los bots de IA no lo ejecutan. Tú ves la página completa; ellos, casi nada.' };
  if (falla('cortafuegos')) return { ...base, nivel: 'cerrada' as const, titular: 'Tu servidor parece frenar a los bots de IA',
    resumen: 'Dejamos de poder entrar en cuanto la visita menciona a un bot de IA. Antes de tocar nada más, conviene revisar el cortafuegos.' };
  if (mal.length >= 2 || mal.some((x) => x.estado === 'fallo')) return { ...base, nivel: 'mejorable' as const, titular: 'La IA puede leerte, pero le faltan pistas',
    resumen: 'No hemos visto ningún bloqueo. Lo que falta es que tu web diga con más claridad quién eres, qué haces y por qué fiarse de ti.' };
  return { ...base, nivel: 'bien' as const, titular: 'Tu web no es lo que te frena',
    resumen: `La portada cumple ${mal.length ? 'casi todo ' : ''}lo que se puede comprobar desde fuera. Si aun así no apareces, lo más probable es que falte lo que otros dicen de ti: medios, directorios, reseñas y menciones en tu sector.` };
}
