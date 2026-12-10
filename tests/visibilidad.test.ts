// Se ejecuta con `npm test` (corredor de pruebas de Node, con tsx para TypeScript).
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import zlib from 'node:zlib';
import { crearPedir, esPublica, normalizar, ErrorRed, type Pedir } from '../src/lib/visibilidad/red';
import { encaja, leerRobots, permitido } from '../src/lib/visibilidad/robots';
import { leerPagina } from '../src/lib/visibilidad/pagina';
import { analizar } from '../src/lib/visibilidad/analizar';

test('normalizar: acepta dominios y rechaza lo peligroso', () => {
  assert.equal(normalizar(' miempresa.es '), 'https://miempresa.es/');
  assert.equal(normalizar('http://www.miempresa.es/a?b=1'), 'https://www.miempresa.es/');
  assert.equal(normalizar('https://cafetería.es'), 'https://xn--cafetera-i2a.es/');
  for (const x of ['', 'hola', 'localhost', '127.0.0.1', 'http://2130706433/', 'http://0x7f.1/', 'http://[::1]/', 'ftp://a.es', 'file:///etc/passwd', 'javascript:alert(1)', 'https://u:p@a.es', 'https://a.es:8080', 'a.local', 'metadata.google.internal', 'dos palabras.es'])
    assert.equal(normalizar(x), null, x);
});
test('esPublica: bloquea redes internas en IPv4 e IPv6', () => {
  for (const x of ['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', '::ffff:127.0.0.1', '::ffff:7f00:1', 'fd00::1', 'fe80::1', '64:ff9b::7f00:1', '2002:7f00:1::', 'x']) assert.equal(esPublica(x), false, x);
  for (const x of ['8.8.8.8', '76.76.21.21', '2606:4700::1111']) assert.equal(esPublica(x), true, x);
});

test('robots: grupos, comodines y regla más larga', () => {
  const r = leerRobots('User-agent: *\nDisallow: /privado\n\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /\nAllow: /$\nSitemap: https://a.es/s.xml');
  assert.equal(permitido(r, 'Googlebot'), true);
  assert.equal(permitido(r, 'Googlebot', '/privado/x'), false);
  assert.equal(permitido(r, 'gptbot', '/'), true);
  assert.equal(permitido(r, 'ClaudeBot', '/a'), false);
  assert.deepEqual(r.sitemaps, ['https://a.es/s.xml']);
  assert.equal(permitido(leerRobots('User-agent: *\nDisallow:'), 'GPTBot'), true);
  assert.equal(permitido(leerRobots('User-agent: *\nDisallow: /\nUser-agent: Googlebot\nAllow: /'), 'OAI-SearchBot'), false);
  assert.equal(encaja('/*.pdf$', '/a/b.pdf'), true);
  assert.equal(encaja('/*.pdf$', '/a.pdf?x'), false);
  assert.equal(encaja('/a*b*c', '/a1b2'), false);
  assert.equal(encaja('*'.repeat(5000) + 'z', '/' + 'a'.repeat(5000)), false);
});

test('pagina: no cuenta scripts ni estilos y aplana JSON-LD', () => {
  const p = leerPagina('<html><head><title>Reformas &amp; más</title><style>a b c</style><script type="application/ld+json">{"@graph":[{"@type":"WebSite","publisher":{"@type":"Dentist","name":"X"}}]}</script><script type="application/ld+json">{mal}</script></head><body><h1>Hola <b>mundo</b></h1><svg><title>no</title></svg><script>var uno=1</script><noscript>activa js</noscript><a href="/x"><img alt="Equipo"></a></body></html>');
  assert.equal(p.titulo, 'Reformas & más');
  assert.deepEqual(p.h1, ['Hola mundo']);
  assert.equal(p.palabras, 2);
  assert.equal(p.schema.length, 2);
  assert.equal(p.enlaces[0].texto, 'Equipo');
});

// ── Red: servidor local con el «DNS» cambiado solo para la prueba ──
const servidor = http.createServer((q, r) => {
  if (q.url === '/bomba') { r.setHeader('content-encoding', 'gzip'); return r.end(zlib.gzipSync(Buffer.alloc(50_000_000, 97))); }
  if (q.url === '/bucle') { r.statusCode = 302; r.setHeader('location', '/bucle'); return r.end(); }
  if (q.url === '/dentro') { r.statusCode = 302; r.setHeader('location', 'http://interno.es/'); return r.end(); }
  if (q.url === '/lento') return;
  if (q.url === '/latin') { r.setHeader('content-type', 'text/html; charset=iso-8859-1'); return r.end(Buffer.from('añ', 'latin1')); }
  r.end('ok');
});
test('red: topes, plazos, redirecciones y destinos internos', async () => {
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
  const puerto = (servidor.address() as { port: number }).port;
  const b = `http://prueba.es:${puerto}`;
  const pedir = crearPedir({
    buscar: (h, cb) => cb(null, [{ address: h === 'interno.es' ? '10.0.0.1' : '127.0.0.1', family: 4 }]),
    publica: (ip) => ip === '127.0.0.1', valida: () => true,
  });
  const codigo = (x: string) => (e: unknown) => e instanceof ErrorRed && e.codigo === x;
  assert.equal((await pedir(b + '/')).cuerpo, 'ok');
  assert.equal((await pedir(b + '/latin')).cuerpo, 'añ');
  assert.equal((await pedir(b + '/bomba', { max: 1000 })).cuerpo.length, 1000);
  await assert.rejects(pedir(b + '/bucle'), codigo('redirecciones'));
  await assert.rejects(pedir(b + '/dentro'), codigo('privada'));
  await assert.rejects(pedir(b + '/lento', { plazo: 200 }), codigo('tiempo'));
  // Con el entorno real, un nombre que resuelve a una red interna no pasa.
  await assert.rejects(crearPedir({ buscar: (_h, cb) => cb(null, [{ address: '8.8.8.8', family: 4 }, { address: '169.254.169.254', family: 4 }]), publica: esPublica, valida: () => true })('http://trampa.es/'), codigo('privada'));
  servidor.close(); servidor.closeAllConnections();
});

// ── Análisis completo con webs de mentira ──
const texto = 'Hacemos reformas integrales de viviendas y locales en Vigo y alrededores. '.repeat(25);
const buena = `<html><head><title>Reformas integrales en Vigo | Obras Prado</title><meta name="description" content="Reformas integrales de viviendas y locales en Vigo, con presupuesto cerrado y plazo por escrito."><script type="application/ld+json">{"@type":"GeneralContractor","name":"Obras Prado","telephone":"1"}</script></head><body><h1>Reformas en Vigo</h1><p>${texto}</p><a href="/quienes-somos/">Quiénes somos</a><a href="tel:+34986000000">Llama</a><a href="https://www.linkedin.com/company/x">in</a><a href="/blog/">Blog</a><a href="/preguntas-frecuentes/">Dudas</a></body></html>`;
const web = (o: { html?: string; robots?: string; cab?: Record<string, string>; estado?: number; waf?: RegExp; mapa?: boolean }): Pedir => async (url, opc = {}) => {
  const ruta = new URL(url).pathname;
  const r = (estado: number, cuerpo: string, tipo: string) => ({ url, estado, cuerpo, cabeceras: { 'content-type': tipo, ...(ruta === '/' ? o.cab : {}) } });
  if (ruta === '/robots.txt') return o.robots === undefined ? r(404, '', 'text/html') : r(200, o.robots, 'text/plain');
  if (ruta === '/sitemap.xml') return o.mapa === false ? r(404, '', 'text/html') : r(200, '<urlset></urlset>', 'application/xml');
  if (o.waf?.test(opc.agente ?? '')) return r(403, '', 'text/html');
  return r(o.estado ?? 200, o.html ?? buena, 'text/html');
};
const est = (r: Awaited<ReturnType<typeof analizar>>, id: string) => r.comprobaciones.find((x) => x.id === id)?.estado;

test('análisis: web en orden', async () => {
  const r = await analizar('https://obrasprado.es/', web({}));
  assert.deepEqual(r.comprobaciones.filter((x) => x.estado !== 'ok').map((x) => x.id), []);
  assert.equal(r.nivel, 'bien'); assert.equal(r.marca, 'Obras Prado');
});
test('análisis: robots.txt bloquea a una parte o a todos', async () => {
  const uno = await analizar('https://a.es/', web({ robots: 'User-agent: PerplexityBot\nDisallow: /' }));
  assert.equal(uno.titular, 'Le has cerrado la puerta a Perplexity'); assert.equal(uno.causas[0], 'robots');
  assert.equal((await analizar('https://a.es/', web({ robots: 'User-agent: *\nDisallow: /' }))).titular, 'Tu web le cierra la puerta a la IA');
  const solo = await analizar('https://a.es/', web({ robots: 'User-agent: GPTBot\nDisallow: /' }));
  assert.equal(est(solo, 'entrenamiento'), 'aviso'); assert.equal(solo.nivel, 'bien');
});
test('análisis: noindex, límite de texto y cabeceras dirigidas a otro bot', async () => {
  assert.equal(est(await analizar('https://a.es/', web({ cab: { 'x-robots-tag': 'noindex, nofollow' } })), 'indexable'), 'fallo');
  assert.equal(est(await analizar('https://a.es/', web({ cab: { 'x-robots-tag': 'googlebot: noindex' } })), 'indexable'), 'fallo');
  assert.equal(est(await analizar('https://a.es/', web({ cab: { 'x-robots-tag': 'otrobot: noindex' } })), 'indexable'), 'ok');
  const m = (x: string) => web({ html: buena.replace('</head>', `<meta name="robots" content="${x}"></head>`) });
  assert.equal(est(await analizar('https://a.es/', m('index, max-snippet:160')), 'fragmento'), 'aviso');
  assert.equal(est(await analizar('https://a.es/', m('index, max-snippet:-1, max-image-preview:large')), 'fragmento'), 'ok');
  assert.equal((await analizar('https://a.es/', m('nosnippet'))).nivel, 'cerrada');
});
test('análisis: página hecha con JavaScript, cortafuegos y web que no deja entrar', async () => {
  const v = await analizar('https://a.es/', web({ html: '<html><head><title>Mi aplicación de reformas</title></head><body><div id="root"></div><script src="a.js"></script></body></html>' }));
  assert.equal(v.nivel, 'vacia'); assert.equal(v.causas[0], 'texto'); assert.equal(est(v, 'quienes'), 'nc'); assert.equal(est(v, 'titulo'), 'ok');
  const w = await analizar('https://a.es/', web({ waf: /GPTBot|ClaudeBot/ }));
  assert.equal(est(w, 'cortafuegos'), 'fallo'); assert.match(w.comprobaciones.find((x) => x.id === 'cortafuegos')!.detalle, /GPTBot y ClaudeBot recibe un error 403/);
  const n = await analizar('https://a.es/', web({ estado: 403 }));
  assert.equal(n.nivel, 'sinlectura'); assert.equal(est(n, 'texto'), undefined);
});
test('análisis: un robots.txt que no se deja leer queda sin comprobar', async () => {
  const p = web({});
  const r = await analizar('https://a.es/', (u, o) => u.endsWith('/robots.txt') ? Promise.resolve({ url: u, estado: 403, cuerpo: '', cabeceras: {} }) : p(u, o));
  assert.equal(est(r, 'robots'), 'nc'); assert.equal(r.nivel, 'bien');
});
test('análisis: un nombre malicioso no rompe el código de ejemplo', async () => {
  const r = await analizar('https://a.es/', web({ html: '<title>x</title><meta property="og:site_name" content="</script><script>alert(1)</script>"><p>' + texto }));
  assert.equal(r.comprobaciones.find((x) => x.id === 'schema')!.codigo!.match(/<\/script>/g)!.length, 1);
});
