// Lee de una ficha de producto lo que llega en el HTML, sin ejecutar JavaScript:
// imágenes, listas, botones, precio, textos de envío y devoluciones, datos estructurados.
import { Parser } from 'htmlparser2';
import { objetos } from '../visibilidad/pagina';

export interface Imagen { src: string; alt: string | null }
export interface Ficha {
  titulo: string; h1: string[]; viewport: string; ogTipo: string;
  texto: string; palabras: number;
  imagenes: Imagen[];         // del cuerpo, sin cabecera, menú ni pie
  vinetas: number;            // elementos de lista con texto, fuera de menú y pie
  tablas: number;
  botones: string[];          // textos de botones y enlaces con pinta de botón
  formCarrito: boolean;       // formulario que añade al carrito (Shopify, WooCommerce…)
  enlaces: { href: string; texto: string }[];
  scripts: string[];          // src de los scripts externos
  noindex: boolean;
  schema: Record<string, unknown>[];
}

const OCULTOS = new Set(['script', 'style', 'noscript', 'template', 'svg', 'iframe', 'head']);
const MARCO = new Set(['nav', 'header', 'footer']);
const limpio = (s: string) => s.replace(/\s+/g, ' ').trim();

export function leerFicha(html: string): Ficha {
  const f: Ficha = { titulo: '', h1: [], viewport: '', ogTipo: '', texto: '', palabras: 0, imagenes: [], vinetas: 0, tablas: 0, botones: [], formCarrito: false, enlaces: [], scripts: [], noindex: false, schema: [] };
  let ocultos = 0, enTitulo = false, json: string | null = null;
  // Menú, cabecera y pie: se guarda la profundidad a la que se abrió cada uno.
  let fondo = 0;
  const marcos: number[] = [];
  let h1: string | null = null, li: string | null = null, boton: string | null = null;
  let enlace: { href: string; texto: string } | null = null;
  const texto: string[] = [];

  const parser = new Parser({
    onopentag(n, a) {
      fondo++;
      if (OCULTOS.has(n)) ocultos++;
      // Los menús y pies con role también cuentan como marco.
      if (MARCO.has(n) || /^(navigation|banner|contentinfo)$/.test(a.role ?? '')) marcos.push(fondo);
      const marco = marcos.length > 0;
      if (n === 'title' && !f.titulo) enTitulo = true;
      if (n === 'script') {
        if ((a.type ?? '').toLowerCase().includes('ld+json')) json = '';
        else if (a.src && f.scripts.length < 300) f.scripts.push(a.src);
      }
      if (n === 'meta') {
        const nombre = (a.name ?? a.property ?? '').toLowerCase();
        if (nombre === 'viewport') f.viewport = (a.content ?? '').toLowerCase();
        if (nombre === 'og:type') f.ogTipo = (a.content ?? '').toLowerCase();
        if (['robots', 'googlebot'].includes(nombre) && /\b(noindex|none)\b/i.test(a.content ?? '')) f.noindex = true;
      }
      if (n === 'h1') h1 = '';
      if (n === 'li' && !marco) li = '';
      if (n === 'table' && !marco) f.tablas++;
      if (n === 'img' && !marco && f.imagenes.length < 200) {
        const src = a.src || a['data-src'] || a['data-lazy-src'] || a['data-original'] || (a.srcset ?? a['data-srcset'] ?? '').split(/[\s,]/)[0] || '';
        const ancho = Number(a.width);
        // Fuera iconos, píxeles de seguimiento y logotipos.
        if (src && !/^data:/.test(src) && !/\.svg(\?|$)|logo|icon|sprite|pixel|spacer|placeholder|badge|flag|payment|pago/i.test(src) && !(ancho && ancho < 80)) f.imagenes.push({ src, alt: a.alt === undefined ? null : limpio(a.alt) });
      }
      if (n === 'button' || (n === 'input' && /^(submit|button)$/i.test(a.type ?? ''))) {
        if (n === 'input') f.botones.push(limpio(a.value ?? '') + ' ' + (a.name ?? '')); else boton = `${a['aria-label'] ?? ''} ${a.name ?? ''} `;
      }
      if (n === 'form' && /\/cart\/add|add-to-cart|add_to_cart|anadir|carrito|cesta|basket/i.test(`${a.action ?? ''} ${a.class ?? ''} ${a.id ?? ''}`)) f.formCarrito = true;
      if ((n === 'input' || n === 'button') && /^add-to-cart$/i.test(a.name ?? '')) f.formCarrito = true;   // WooCommerce
      if (n === 'a' && a.href && f.enlaces.length < 2000) {
        enlace = { href: a.href, texto: a['aria-label'] ?? '' };
        f.enlaces.push(enlace);
        if (/\b(btn|button|boton|add-to-cart|buy)\b/i.test(a.class ?? '')) boton = '';
      }
      texto.push(' ');
    },
    ontext(t) {
      if (json !== null) { json += t; return; }
      if (enTitulo) { f.titulo += t; return; }
      if (ocultos) return;
      if (!marcos.length) texto.push(t);
      if (h1 !== null) h1 += t;
      if (li !== null) li += t;
      if (boton !== null) boton += t;
      if (enlace) enlace.texto += t;
    },
    onclosetag(n) {
      if (marcos.at(-1) === fondo) marcos.pop();
      fondo--;
      if (OCULTOS.has(n)) ocultos--;
      if (n === 'title') enTitulo = false;
      if (n === 'script' && json !== null) {
        try { f.schema.push(...objetos(JSON.parse(json))); } catch { /* JSON-LD mal escrito */ }
        json = null;
      }
      if (n === 'h1' && h1 !== null) { const t = limpio(h1); if (t) f.h1.push(t); h1 = null; }
      if (n === 'li' && li !== null) { const t = limpio(li).length; if (t >= 8 && t <= 400) f.vinetas++; li = null; }
      if ((n === 'button' || n === 'a') && boton !== null) { const t = limpio(boton); if (t) f.botones.push(t); boton = null; }
      if (n === 'a') enlace = null;
      texto.push(' ');
    },
  }, { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true, recognizeSelfClosing: true });

  parser.write(html);
  parser.end();

  f.titulo = limpio(f.titulo);
  f.texto = limpio(texto.join(''));
  f.palabras = (f.texto.match(/[\p{L}\p{N}]{2,}/gu) ?? []).length;
  for (const e of f.enlaces) e.texto = limpio(e.texto);
  return f;
}
