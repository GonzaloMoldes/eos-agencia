// Test de ficha de producto: análisis con una tienda simulada (sin red).
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarPagina, ErrorRed, type Pedir } from '../src/lib/visibilidad/red';
import { leerFicha } from '../src/lib/ficha/pagina';
import { analizar } from '../src/lib/ficha/analizar';

const tienda = (html: string, estado = 200): Pedir => async (url) => ({ url, estado, cabeceras: { 'content-type': 'text/html; charset=utf-8' }, cuerpo: html });
const relleno = 'Texto de relleno para que la ficha tenga contenido suficiente y legible. '.repeat(12);
const BUENA = `<html><head><title>Cafetera</title><meta name="viewport" content="width=device-width, initial-scale=1">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: 'Cafetera italiana de acero 6 tazas', image: ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'], description: 'Una cafetera '.repeat(40), aggregateRating: { '@type': 'AggregateRating', ratingValue: 4.7, reviewCount: 31 }, offers: { '@type': 'Offer', price: '39.90', priceCurrency: 'EUR', availability: 'https://schema.org/InStock', shippingDetails: {}, hasMerchantReturnPolicy: {} } })}</script></head>
<body><header><nav><ul><li>Inicio de la tienda</li><li>Cafeteras y más</li><li>Contacto general</li></ul></nav></header>
<h1>Cafetera italiana de acero 6 tazas</h1><img src="/a.jpg" alt="Cafetera"><img src="/b.jpg" alt="Detalle">
<p>39,90 €</p><ul><li>Acero inoxidable 18/10</li><li>Apta para inducción</li><li>Asa que no quema</li></ul>
<p>Envío gratis desde 50 €. Recíbelo en 24-48 h. Devolución gratis en 30 días.</p>
<form action="/cart/add"><button type="submit">Añadir al carrito</button></form><a href="https://wa.me/34600000000">WhatsApp</a><p>${relleno}</p></body></html>`;

test('normalizarPagina: conserva la ruta y rechaza lo peligroso', () => {
  assert.equal(normalizarPagina('tienda.es/producto/cafetera?talla=m#fotos'), 'https://tienda.es/producto/cafetera?talla=m');
  assert.equal(normalizarPagina('http://www.tienda.es/p'), 'https://www.tienda.es/p');
  for (const x of ['', 'localhost/p', 'http://127.0.0.1/p', 'https://a.es:8080/p', 'ftp://a.es/p', 'a b.es']) assert.equal(normalizarPagina(x), null, x);
});

test('leerFicha: ignora menú y pie al contar viñetas e imágenes', () => {
  const f = leerFicha('<header><img src="/logo.png"><ul><li>Inicio de la tienda</li></ul></header><div role="navigation"><ul><li>Otra cosa larga</li></ul></div><ul><li>Acero inoxidable</li></ul><img src="/x.jpg"><img src="/icono.svg"><footer><ul><li>Aviso legal</li></ul></footer>');
  assert.equal(f.vinetas, 1);
  assert.deepEqual(f.imagenes.map((i) => i.src), ['/x.jpg']);
});

test('analizar: una ficha completa sale bien', async () => {
  const r = await analizar('https://tienda.es/cafetera', tienda(BUENA));
  const mal = r.comprobaciones.filter((c) => c.estado !== 'ok').map((c) => c.id);
  assert.deepEqual(mal, []);
  assert.equal(r.nivel, 'bien');
  assert.equal(r.producto, 'Cafetera italiana de acero 6 tazas');
});

test('analizar: sin envío ni opiniones frena la compra y lo pone primero', async () => {
  const html = BUENA.replace(/Envío gratis[^<]*/, '').replace(/,"aggregateRating":\{[^}]*\}/, '').replace(/"shippingDetails":\{\},"hasMerchantReturnPolicy":\{\}/, '"x":1');
  const r = await analizar('https://tienda.es/cafetera', tienda(html));
  assert.equal(r.nivel, 'frena');
  assert.equal(r.causas[0], 'envio');
  assert.ok(r.comprobaciones.find((c) => c.id === 'resenas')!.estado === 'aviso');
  assert.ok(r.comprobaciones.find((c) => c.id === 'schemaEnvio')!.estado === 'aviso');
});

test('analizar: portada, ficha vacía y tienda que no responde', async () => {
  assert.equal((await analizar('https://tienda.es/', tienda('<html><body><h1>Bienvenidos</h1><p>Nuestra tienda</p></body></html>'))).nivel, 'noficha');
  const vacia = await analizar('https://tienda.es/p', tienda('<html><head><meta property="og:type" content="product"></head><body><div id="app"></div></body></html>'));
  assert.equal(vacia.nivel, 'vacia');
  assert.equal(vacia.comprobaciones.find((c) => c.id === 'imagenes')!.estado, 'nc');
  assert.equal((await analizar('https://tienda.es/p', tienda('', 403))).nivel, 'sinlectura');
  await assert.rejects(analizar('https://noexiste.es/p', async () => { throw new ErrorRed('dns'); }), /no_existe/);
});
