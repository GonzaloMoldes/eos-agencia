// Test de ficha de producto: lo que se puede comprobar desde fuera en una ficha y
// que influye en que quien llega compre. Solo se afirma lo que se ha visto en el
// HTML; lo que no se puede saber así (carrito, pago, calidad de las fotos, precio
// frente a la competencia) se dice en pantalla (ver TestFicha.astro).
//
// Criterios de datos estructurados (revisados el 16/12/2026):
//   https://developers.google.com/search/docs/appearance/structured-data/product-snippet
//   https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
import { crearPedir, ErrorRed, type Pedir, type Respuesta } from '../visibilidad/red';
import { sinTildes, tipos } from '../visibilidad/pagina';
import { leerFicha, type Ficha } from './pagina';

export type BloqueFicha = 'producto' | 'compra' | 'confianza' | 'google';
export const BLOQUES_FICHA: Record<BloqueFicha, string> = {
  producto: '¿Explica bien el producto?',
  compra: '¿Pone fácil comprar?',
  confianza: '¿Da confianza?',
  google: '¿Lo entiende Google?',
};
export type Estado = 'ok' | 'aviso' | 'fallo' | 'nc';
export interface Comprobacion {
  id: string; bloque: BloqueFicha; titulo: string; estado: Estado;
  critico?: boolean;
  detalle: string; causa?: string; solucion?: string; codigo?: string;
}
export type Nivel = 'sinlectura' | 'noficha' | 'vacia' | 'frena' | 'mejorable' | 'bien';
export interface Resultado {
  dominio: string; url: string; producto: string; nivel: Nivel;
  titular: string; resumen: string;
  causas: string[]; bien: number; total: number;
  comprobaciones: Comprobacion[];
}

// Navegador corriente: queremos ver la ficha como la ve un cliente.
const AGENTE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 EOSStudio-Test/1.0 (+https://www.eosstudio.es/)';
const corta = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const palabras = (s: string) => (s.match(/[\p{L}\p{N}]{2,}/gu) ?? []).length;
const sinHtml = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&[a-z#\d]+;/gi, ' ');

export class ErrorAnalisis extends Error {
  constructor(public codigo: 'no_existe') { super(codigo); }
}

export async function analizar(url: string, pedir: Pedir = crearPedir()): Promise<Resultado> {
  let r: Respuesta | null = null;
  let error = '';
  const inicio = Date.now();
  try {
    r = await pedir(url, { plazo: 10_000, max: 3_000_000, agente: AGENTE });
  } catch (e) {
    error = e instanceof ErrorRed ? e.codigo : 'conexion';
    if (error === 'dns' || error === 'privada' || error === 'url') throw new ErrorAnalisis('no_existe');
  }
  const ms = Date.now() - inicio;
  const final = r?.url ?? url;
  const u = new URL(final);
  const dominio = u.hostname.replace(/^www\./, '');
  const leida = !!r && r.estado >= 200 && r.estado < 300 && /html|^$/.test(r.cabeceras['content-type'] ?? '');
  const c: Comprobacion[] = [];
  const pon = (x: Comprobacion) => {
    if (x.estado === 'ok' || x.estado === 'nc') { delete x.causa; delete x.solucion; delete x.codigo; }
    c.push(x);
  };

  if (!leida) {
    pon({
      id: 'responde', bloque: 'compra', titulo: 'La ficha carga', critico: true, estado: 'fallo',
      detalle: r ? `La página ha contestado con un código ${r.estado} en lugar de mostrar la ficha.`
        : error === 'tiempo' ? 'La página no ha terminado de cargar en 10 segundos.' : error === 'redirecciones' ? 'La página redirige en bucle.' : 'No hemos podido conectar con la tienda.',
      causa: r && [401, 403, 429, 503].includes(r.estado) ? 'Suele ser un cortafuegos que frena las visitas automáticas. A tus clientes puede no pasarles, pero conviene confirmar que no frena a Googlebot ni a Google Shopping.' : 'Si a un cliente le pasa lo mismo, se va sin ver el producto.',
      solucion: 'Abre la ficha en el móvil con los datos (sin wifi) y en una ventana de incógnito. Si carga, pide a tu hosting o a tu plataforma que revise el cortafuegos y que deje pasar a Googlebot. Si no carga, es lo primero que hay que arreglar.',
    });
    return { dominio, url: final, producto: '', comprobaciones: c, ...veredicto(c, 'sinlectura') };
  }

  const f = leerFicha(r!.cuerpo);
  const prod = f.schema.find((o) => tipos(o).some((t) => /^(Product|ProductGroup|IndividualProduct|ProductModel|Vehicle|Book|SoftwareApplication)$/.test(t)));
  const ofertas = prod ? [prod.offers].flat().filter((o): o is Record<string, unknown> => !!o && typeof o === 'object') : [];
  const variantes = prod ? [prod.hasVariant].flat().filter((o): o is Record<string, unknown> => !!o && typeof o === 'object') : [];
  const todas = [...ofertas, ...variantes.flatMap((v) => [v.offers].flat().filter((o): o is Record<string, unknown> => !!o && typeof o === 'object'))];
  const oferta = todas[0];
  const t = sinTildes(f.texto);
  const botonesT = f.botones.map(sinTildes);
  const COMPRAR = /\b(anadir al carrito|anadir a la cesta|anadir a mi cesta|anadir al pedido|comprar( ahora| ya)?|add to (cart|bag|basket)|buy now|reservar( ahora)?|pedir( ahora)?|lo quiero|anadir)\b/;
  const boton = f.formCarrito || botonesT.some((b) => COMPRAR.test(b));
  const precioTxt = /(\d{1,3}(\.\d{3})*|\d+)([,.]\d{2})?\s?(€|eur\b)|€\s?\d/i.test(f.texto);
  const precio = !!oferta?.price || !!oferta?.lowPrice || !!(oferta?.priceSpecification as Record<string, unknown> | undefined)?.price || precioTxt;
  const esFicha = !!prod || f.ogTipo.includes('product') || (boton && precio);

  if (!esFicha) {
    pon({
      id: 'ficha', bloque: 'producto', titulo: 'Es una ficha de producto', critico: true, estado: 'fallo',
      detalle: u.pathname === '/' ? 'Has escrito la portada de la tienda.' : 'En esta página no vemos un producto con precio y botón de compra.',
      causa: 'El test revisa una ficha concreta: la página de un producto.',
      solucion: 'Abre en tu tienda el producto que más visitas recibe y copia su dirección.',
    });
    return { dominio, url: final, producto: '', comprobaciones: c, ...veredicto(c, 'noficha') };
  }
  const nombre = String(prod?.name ?? '').trim() || f.h1[0] || f.titulo.split(/\s+[|–—-]\s+/)[0] || '';

  // ── Lectura ──
  const vacia = f.palabras < 60;
  pon({
    id: 'texto', bloque: 'producto', titulo: 'La ficha se lee sin esperar', critico: true,
    estado: vacia ? 'fallo' : 'ok',
    detalle: vacia ? `En el HTML de la ficha solo hay ${f.palabras} palabras: el resto lo pinta JavaScript después.` : `La ficha llega con ${f.palabras} palabras de texto en el HTML.`,
    causa: 'Google y los buscadores con IA pueden no ver lo que se pinta después, y en móviles lentos el cliente espera con la pantalla a medio cargar.',
    solucion: 'Pide a quien lleve la tienda que la ficha llegue ya escrita en el HTML (renderizado en servidor). Para comprobarlo: abre la ficha, pulsa Ctrl+U y busca una frase de la descripción.',
  });
  // Lo que no está en el HTML no se puede dar por ausente si la ficha llega vacía.
  const ver = (x: Comprobacion) => pon(vacia && x.estado !== 'ok' ? { ...x, estado: 'nc', detalle: 'No se puede saber: la ficha llega casi vacía y se completa con JavaScript.' } : x);

  // ── Producto ──
  const titulo = f.h1[0] || nombre;
  const pt = palabras(titulo);
  const concreto = /\d/.test(titulo) || pt >= 5;
  ver({
    id: 'titulo', bloque: 'producto', titulo: 'Nombre del producto',
    estado: !titulo ? 'fallo' : pt < 3 ? 'fallo' : concreto ? 'ok' : 'aviso',
    detalle: titulo ? `El producto se llama «${corta(titulo)}».` : 'La ficha no tiene un titular (H1) con el nombre del producto.',
    causa: 'Un nombre genérico no dice si es lo que el cliente busca, y se pierde frente a fichas que dan modelo, medida o material.',
    solucion: 'Escribe el nombre como lo buscaría tu cliente: tipo de producto + rasgo clave + modelo o medida. Por ejemplo, de «Pantalón vaquero» a «Vaquero recto de hombre en algodón orgánico, azul oscuro».',
  });
  const desc = sinHtml(String(prod?.description ?? '')).trim();
  const pd = palabras(desc);
  ver({
    id: 'descripcion', bloque: 'producto', titulo: 'Descripción',
    estado: !prod ? 'nc' : pd < 25 ? 'fallo' : pd < 70 ? 'aviso' : 'ok',
    detalle: !prod ? 'Sin datos estructurados no podemos separar la descripción del resto de la página.' : pd ? `La descripción tiene ${pd} palabras.` : 'El producto no tiene descripción en sus datos estructurados.',
    causa: 'Con tan poco texto el cliente se queda con dudas, y la duda se resuelve en otra tienda.',
    solucion: 'Responde en la descripción a lo que te preguntan por WhatsApp o por teléfono: para quién es, medidas, materiales, cómo se usa, qué incluye y qué no. Empieza por el beneficio y deja lo técnico para después.',
  });
  const lista = f.vinetas >= 3 || f.tablas > 0;
  ver({
    id: 'vinetas', bloque: 'producto', titulo: 'Características fáciles de leer',
    estado: lista ? 'ok' : 'aviso',
    detalle: lista ? (f.tablas ? 'La ficha tiene una tabla o lista de características.' : `La ficha tiene ${f.vinetas} puntos en lista.`) : 'No hemos visto una lista ni una tabla de características.',
    causa: 'En el móvil casi nadie lee párrafos: se escanea. Sin viñetas, lo importante se pierde.',
    solucion: 'Añade 4 o 5 viñetas con las características clave, cada una con su beneficio («Acero inoxidable: no se oxida con el lavavajillas»), y una tabla de medidas o especificaciones.',
  });
  const imgSchema = [prod?.image].flat().filter(Boolean).length;
  const unicas = new Set(f.imagenes.map((i) => i.src.replace(/[?#].*$/, '').replace(/[-_](\d{2,4}x\d{2,4}|small|medium|large|thumb\w*)(?=\.\w+$)/i, ''))).size;
  const nImg = Math.max(imgSchema, unicas);
  ver({
    id: 'imagenes', bloque: 'producto', titulo: 'Fotos del producto',
    estado: nImg >= 4 ? 'ok' : nImg >= 2 ? 'aviso' : 'fallo',
    detalle: nImg ? `Hemos contado ${nImg} ${nImg === 1 ? 'imagen' : 'imágenes'} del producto.` : 'No hemos encontrado fotos del producto en el HTML.',
    causa: 'El cliente no puede tocar el producto: las fotos hacen ese papel. Con pocas, no ve detalles, tamaño ni uso.',
    solucion: 'Sube al menos 5 fotos: fondo neutro, detalle del material, el producto en uso, a escala (en la mano, junto a algo conocido) y lo que incluye la caja. Si puedes, un vídeo corto.',
  });
  const conAlt = f.imagenes.filter((i) => i.alt).length;
  if (f.imagenes.length) ver({
    id: 'alt', bloque: 'google', titulo: 'Texto alternativo de las fotos',
    estado: conAlt / f.imagenes.length >= 0.8 ? 'ok' : 'aviso',
    detalle: `${conAlt} de ${f.imagenes.length} imágenes tienen texto alternativo.`,
    causa: 'Google Imágenes y los lectores de pantalla no saben qué muestra una foto sin él.',
    solucion: 'Describe cada foto en su texto alternativo con el nombre del producto y lo que se ve: «Cafetera italiana de 6 tazas sobre placa de inducción».',
  });

  // ── Compra ──
  ver({
    id: 'precio', bloque: 'compra', titulo: 'Precio visible', critico: true,
    estado: precio ? 'ok' : 'fallo',
    detalle: precio ? 'El precio está en la ficha.' : 'No hemos encontrado el precio en el HTML de la ficha.',
    causa: 'Si el cliente tiene que buscar el precio, se va a buscarlo a otra tienda.',
    solucion: 'Muestra el precio final, con IVA, junto al nombre del producto y cerca del botón de compra.',
  });
  ver({
    id: 'boton', bloque: 'compra', titulo: 'Botón de compra', critico: true,
    estado: boton ? 'ok' : 'aviso',
    detalle: boton ? 'Hay un botón de «Añadir al carrito» o «Comprar».' : 'No hemos visto en el HTML un botón de «Añadir al carrito» o «Comprar». Puede que lo cargue JavaScript: compruébalo en tu móvil.',
    causa: 'Es el paso que convierte una visita en un pedido: tiene que verse sin buscarlo.',
    solucion: 'Pon un botón grande, de un color que no se use en el resto de la página y con un verbo claro («Añadir al carrito»), visible en el móvil sin hacer scroll o fijo en la parte de abajo.',
  });
  const envioTema = /\b(envio|envios|entrega|shipping)\b/.test(t);
  const envioDato = /\b(envio|envios|entrega)s?\b.{0,80}\b(gratis|gratuit[oa]|\d+(,\d+)?\s?€|24|48|72|\d+\s?(-|a)\s?\d+\s?(dias|horas|h)\b|en \d+ (dias|horas)|manana|hoy)/.test(t)
    || /\b(gratis|gratuit[oa]|\d+(,\d+)?\s?€)\b.{0,40}\b(envio|entrega)/.test(t)
    || /\b(recibelo|llega|lo recibes)\b.{0,40}\b(manana|hoy|\d)/.test(t)
    || todas.some((o) => !!o.shippingDetails);
  ver({
    id: 'envio', bloque: 'compra', titulo: 'Gastos y plazo de envío',
    estado: envioDato ? 'ok' : envioTema ? 'aviso' : 'fallo',
    detalle: envioDato ? 'La ficha dice cuánto cuesta el envío o cuándo llega.' : envioTema ? 'La ficha habla del envío, pero no hemos visto ni coste ni plazo.' : 'La ficha no menciona el envío.',
    causa: 'Los gastos de envío que aparecen al final son una de las causas más habituales de carritos abandonados.',
    solucion: 'Escribe junto al botón de compra el coste de envío (o desde cuánto es gratis) y el plazo: «Envío gratis desde 50 €. Recíbelo en 24-48 h».',
  });
  const devol = /\b(devoluci|desistimiento|cambios y devol|cambio gratis|devolver|devuelve|return)/.test(t) || f.enlaces.some((e) => /devoluci|desistimiento|return|cambios/i.test(sinTildes(`${e.texto} ${e.href}`))) || todas.some((o) => !!o.hasMerchantReturnPolicy);
  ver({
    id: 'devoluciones', bloque: 'confianza', titulo: 'Política de devoluciones',
    estado: devol ? 'ok' : 'aviso',
    detalle: devol ? 'La ficha habla de devoluciones o enlaza a la política.' : 'No hemos visto en la ficha nada sobre devoluciones.',
    causa: 'Saber que se puede devolver quita el miedo a equivocarse, sobre todo en la primera compra.',
    solucion: 'Pon una línea junto al botón: «Devolución gratis en 30 días», con enlace a la política completa.',
  });
  const MEDIR = /(\d([.,]\d)?\s?(\/|de|sobre)\s?5\b|\d+\s+(valoraciones|opiniones|resenas|reviews)|estrellas)/;
  const WIDGETS = /judge\.?me|trustpilot|yotpo|ekomi|trustedshops|trusted-shops|reviews\.io|stamped|okendo|loox|opinew|verified-reviews|avis-verifies|customer-?reviews|feefo|bazaarvoice|reviewsolicitors|wpcr|wc-reviews|product-reviews/i;
  const rating = f.schema.some((o) => tipos(o).some((x) => /^(AggregateRating|Review)$/.test(x)));
  const resenas = rating || MEDIR.test(t) || f.scripts.some((s) => WIDGETS.test(s));
  ver({
    id: 'resenas', bloque: 'confianza', titulo: 'Opiniones de clientes',
    estado: resenas ? 'ok' : 'aviso',
    detalle: resenas ? 'La ficha muestra opiniones o valoraciones.' : 'No hemos visto opiniones ni valoraciones en la ficha.',
    causa: 'Lo que dicen otros compradores pesa más que lo que dice la tienda.',
    solucion: 'Activa las opiniones de producto y pide una reseña por correo unos días después de la entrega. Mejor pocas reales que ninguna.',
  });
  const ayuda = f.enlaces.some((e) => /^(tel|mailto):|wa\.me|api\.whatsapp|whatsapp\.com/i.test(e.href))
    || f.scripts.some((s) => /tawk|crisp|intercom|zendesk|zdassets|hubspot|hs-scripts|tidio|livechat|freshchat|drift|gorgias|whatsapp|joinchat|smartsupp|olark|userlike|chatwoot/i.test(s))
    || /(?:\+34[ .]?)?[6789]\d{2}[ .]?\d{2,3}[ .]?\d{2,3}/.test(f.texto) || /\b(whatsapp|chat en vivo|chatea)\b/.test(t);
  ver({
    id: 'ayuda', bloque: 'confianza', titulo: 'Ayuda a mano',
    estado: ayuda ? 'ok' : 'aviso',
    detalle: ayuda ? 'Desde la ficha se puede escribir o llamar (WhatsApp, chat, teléfono o correo).' : 'No hemos visto WhatsApp, chat ni teléfono en la ficha.',
    causa: 'Una duda sin respuesta rápida es una venta que se enfría.',
    solucion: 'Añade un botón de WhatsApp o un chat con horario de respuesta. Apunta las preguntas que te hacen: son el mejor material para mejorar la descripción.',
  });
  const movil = /width\s*=\s*device-width/.test(f.viewport);
  pon({
    id: 'movil', bloque: 'compra', titulo: 'Preparada para el móvil',
    estado: movil ? 'ok' : 'fallo',
    detalle: movil ? 'La ficha se adapta al ancho de la pantalla del móvil.' : 'La ficha no le dice al móvil que se adapte a su pantalla (falta la etiqueta viewport).',
    causa: 'La mayoría de las compras online se hacen desde el móvil. Una ficha que se ve en miniatura no vende.',
    solucion: 'Añade esta etiqueta en el <head> de la tienda (casi cualquier plantilla moderna ya la trae) y revisa la ficha en un móvil real.',
    codigo: '<meta name="viewport" content="width=device-width, initial-scale=1">',
  });
  const kb = Math.round(Buffer.byteLength(r!.cuerpo) / 1024);
  const lenta = ms > 3000 || kb > 900 || f.scripts.length > 45;
  pon({
    id: 'peso', bloque: 'compra', titulo: 'Respuesta y peso de la página',
    estado: lenta ? 'aviso' : 'ok',
    detalle: `La tienda ha tardado ${(ms / 1000).toFixed(1).replace('.', ',')} s en entregar la ficha, que pesa ${kb} KB de HTML y carga ${f.scripts.length} scripts${lenta ? ': es mucho' : ''}.`,
    causa: 'Cada segundo de espera en el móvil hace que se vaya más gente antes de ver el producto.',
    solucion: 'Pasa la ficha por PageSpeed Insights (pagespeed.web.dev) en modo móvil. Lo habitual: quitar plugins y apps que no usas, comprimir las fotos (WebP) y revisar el plan de hosting.',
  });

  // ── Google ──
  const falta = (o: Record<string, unknown> | undefined, k: string) => !o || o[k] === undefined || o[k] === '';
  const sinPrecio = !oferta || (falta(oferta, 'price') && falta(oferta, 'lowPrice') && !oferta.priceSpecification);
  const faltan = !prod ? [] : [...(oferta ? [] : ['offers']), ...(oferta && sinPrecio ? ['price'] : []), ...(oferta && falta(oferta, 'priceCurrency') && !oferta.priceSpecification ? ['priceCurrency'] : []), ...(oferta && falta(oferta, 'availability') ? ['availability'] : []), ...(prod.image ? [] : ['image'])];
  const modelo = {
    '@context': 'https://schema.org', '@type': 'Product', name: nombre || 'Nombre del producto',
    image: ['https://…/foto-1.jpg', 'https://…/foto-2.jpg'], description: 'Descripción del producto', sku: '…', brand: { '@type': 'Brand', name: '…' },
    offers: {
      '@type': 'Offer', url: final, price: '00.00', priceCurrency: 'EUR', availability: 'https://schema.org/InStock',
      shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'EUR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ES' }, deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' } } },
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'ES', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 30, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn' },
    },
  };
  const json = `<script type="application/ld+json">\n${JSON.stringify(modelo, null, 2).replace(/</g, '\\u003c')}\n</script>`;
  pon({
    id: 'schema', bloque: 'google', titulo: 'Datos estructurados de producto',
    estado: !prod ? 'fallo' : faltan.length ? 'aviso' : 'ok',
    detalle: !prod ? 'La ficha no tiene datos estructurados de producto (Product).' : faltan.length ? `Hay datos de producto, pero les falta: ${faltan.join(', ')}.` : 'Hay datos de producto con precio, moneda, disponibilidad e imagen.',
    causa: 'Con ellos Google puede enseñar precio, stock y estrellas en los resultados, y llevar el producto a Shopping y a sus respuestas con IA.',
    solucion: 'En WooCommerce o Shopify suele bastar con la plantilla o un plugin de SEO actualizado. Si no, este es el modelo: completa los valores y pégalo en la ficha.',
    codigo: json,
  });
  const envioS = todas.some((o) => !!o.shippingDetails), devolS = todas.some((o) => !!o.hasMerchantReturnPolicy);
  if (prod) pon({
    id: 'schemaEnvio', bloque: 'google', titulo: 'Envío y devoluciones para Google',
    estado: envioS && devolS ? 'ok' : 'aviso',
    detalle: envioS && devolS ? 'Los datos de producto incluyen envío y devoluciones.' : `A los datos de producto les falta ${[envioS ? '' : 'el envío (shippingDetails)', devolS ? '' : 'la política de devoluciones (hasMerchantReturnPolicy)'].filter(Boolean).join(' y ')}.`,
    causa: 'Google puede mostrar «envío gratis» o «devolución en 30 días» junto a tu precio, y eso decide clics frente a la competencia.',
    solucion: 'Añádelos dentro de «offers» como en el modelo del punto anterior, o configúralos en Google Merchant Center para toda la tienda.',
  });
  pon({
    id: 'indexable', bloque: 'google', titulo: 'Google puede mostrarla', critico: f.noindex,
    estado: f.noindex ? 'fallo' : 'ok',
    detalle: f.noindex ? 'La ficha lleva la orden «noindex»: pide a Google que no la muestre.' : 'No hay ninguna orden que impida mostrarla en Google.',
    causa: 'Una ficha fuera de Google solo vende con publicidad.',
    solucion: 'Quita «noindex» de la etiqueta meta robots de la ficha (en WordPress, desde tu plugin de SEO).',
  });

  return { dominio, url: final, producto: corta(nombre, 80), comprobaciones: c, ...veredicto(c) };
}

function veredicto(c: Comprobacion[], forzado?: Nivel) {
  const mal = c.filter((x) => x.estado === 'fallo' || x.estado === 'aviso');
  const ORDEN = ['precio', 'boton', 'envio', 'imagenes', 'descripcion', 'titulo', 'movil', 'devoluciones', 'resenas', 'vinetas', 'ayuda', 'schema', 'peso', 'indexable', 'schemaEnvio', 'alt'];
  const peso = (x: Comprobacion) => (x.estado === 'fallo' ? 0 : 1) * 100 + (ORDEN.indexOf(x.id) + 1 || 50);
  const causas = [...mal].sort((a, b) => peso(a) - peso(b)).slice(0, 3).map((x) => x.id);
  const medidas = c.filter((x) => x.estado !== 'nc');
  const base = { causas, bien: medidas.filter((x) => x.estado === 'ok').length, total: medidas.length };
  const falla = (id: string) => c.some((x) => x.id === id && x.estado === 'fallo');

  if (forzado === 'sinlectura') return { ...base, nivel: forzado, titular: 'No hemos podido abrir la ficha',
    resumen: 'La tienda no nos ha dejado entrar. Puede ser un cortafuegos que solo frena las visitas automáticas, pero merece la pena comprobar que tus clientes y Google sí llegan.' };
  if (forzado === 'noficha') return { ...base, nivel: forzado, titular: 'Esta página no parece una ficha de producto',
    resumen: 'Pega la dirección de un producto concreto, no la portada ni una categoría. Mejor el que más visitas tiene y menos vende.' };
  if (falla('texto')) return { ...base, nivel: 'vacia' as const, titular: 'Tu ficha llega casi vacía',
    resumen: 'El texto del producto aparece cuando el navegador ejecuta JavaScript. Tú lo ves; Google, los buscadores con IA y los móviles lentos, no siempre.' };
  if (falla('precio') || falla('envio') || falla('movil') || falla('indexable')) return { ...base, nivel: 'frena' as const, titular: 'Tu ficha frena la compra',
    resumen: 'Falta algo que el cliente necesita saber antes de decidir. Cuando no lo encuentra, no pregunta: se va a otra tienda.' };
  if (mal.length >= 3) return { ...base, nivel: 'mejorable' as const, titular: 'Tu ficha deja demasiadas dudas',
    resumen: 'Se puede comprar, pero quien llega con ganas se encuentra preguntas sin responder. Cada una es un motivo para irse a comparar.' };
  return { ...base, nivel: 'bien' as const, titular: mal.length ? 'Tu ficha está cerca: le faltan detalles' : 'Tu ficha cumple lo básico',
    resumen: 'Lo que se puede comprobar desde fuera está bien. Si aun así no vende, mira el tráfico (¿llega gente que busca este producto?), el precio frente a la competencia y el proceso de pago, que este test no ve.' };
}
