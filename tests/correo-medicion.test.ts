// Tests de correo y de medición de anuncios, con DNS y webs simuladas (sin red).
import test from 'node:test';
import assert from 'node:assert/strict';
import { analizar as correo, dominioDe, type Dns } from '../src/lib/correo/analizar';
import { analizar as medicion } from '../src/lib/medicion/analizar';
import type { Pedir } from '../src/lib/visibilidad/red';

const dns = (z: Record<string, string[] | { exchange: string; priority: number }[]>): Dns => ({
  mx: async (d) => (z[`MX ${d}`] as never) ?? null,
  txt: async (d) => (z[d] as string[]) ?? null,
  existe: async (d) => !!z[`A ${d}`],
});
const GOOGLE = { 'MX tienda.es': [{ exchange: 'aspmx.l.google.com', priority: 1 }], '_spf.google.com': ['v=spf1 include:_netblocks.google.com ~all'] };

test('dominioDe: acepta correos, webs y dominios', () => {
  assert.equal(dominioDe('Ana@Tienda.es'), 'tienda.es');
  assert.equal(dominioDe('https://www.tienda.es/contacto'), 'tienda.es');
  for (const x of ['', 'hola', '1.2.3.4', 'a b.es']) assert.equal(dominioDe(x), null, x);
});

test('correo: Google bien configurado sale bien', async () => {
  const r = await correo('tienda.es', dns({ ...GOOGLE, 'tienda.es': ['v=spf1 include:_spf.google.com ~all'], '_dmarc.tienda.es': ['v=DMARC1; p=quarantine; rua=mailto:d@tienda.es'], 'google._domainkey.tienda.es': ['v=DKIM1; k=rsa; p=MIIB'] }));
  assert.equal(r.nivel, 'bien');
  assert.deepEqual(r.comprobaciones.filter((c) => c.estado !== 'ok').map((c) => c.id), []);
  assert.match(r.comprobaciones[0].detalle, /Google Workspace/);
});

test('correo: sin DMARC, sin DKIM y dos SPF va a spam', async () => {
  const r = await correo('tienda.es', dns({ ...GOOGLE, 'tienda.es': ['v=spf1 include:_spf.google.com ~all', 'v=spf1 a mx -all'] }));
  assert.equal(r.nivel, 'spam');
  const e = Object.fromEntries(r.comprobaciones.map((c) => [c.id, c.estado]));
  assert.deepEqual(e, { mx: 'ok', spf: 'fallo', dkim: 'fallo', dmarc: 'fallo' });
  assert.equal(r.causas[0], 'spf');
});

test('correo: p=none y +all, y dominio sin buzón ni existencia', async () => {
  const r = await correo('tienda.es', dns({ ...GOOGLE, 'tienda.es': ['v=spf1 +all'], '_dmarc.tienda.es': ['v=DMARC1; p=none'], 'google._domainkey.tienda.es': ['v=DKIM1; p=X'] }));
  assert.equal(r.comprobaciones.find((c) => c.id === 'spf')!.estado, 'fallo');
  assert.equal(r.comprobaciones.find((c) => c.id === 'dmarc')!.estado, 'aviso');
  const sin = await correo('web.es', dns({ 'A web.es': ['1'] }));
  assert.equal(sin.nivel, 'sinbuzon');
  await assert.rejects(correo('noexiste.es', dns({})), /no_existe/);
});

const web = (html: string, gtm = ''): Pedir => async (url) => ({ url, estado: 200, cabeceras: { 'content-type': 'text/html' }, cuerpo: url.includes('gtm.js') ? gtm : html });

test('medicion: web completa con GTM sale bien', async () => {
  const html = `<html><head><script>window.dataLayer=[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});</script>
  <script src="https://www.googletagmanager.com/gtm.js?id=GTM-ABC123"></script></head><body><form><input type="email" name="email"><textarea></textarea></form><a href="https://wa.me/34600">WhatsApp</a></body></html>`;
  const r = await medicion('https://tienda.es/', web(html, 'var x={"vtp_measurementId":"G-ABC1234567"}; "AW-123456789"; "vtp_conversionLabel":"abc"; connect.facebook.net/en_US/fbevents.js'));
  const e = Object.fromEntries(r.comprobaciones.map((c) => [c.id, c.estado]));
  assert.deepEqual(e, { analitica: 'ok', anuncios: 'ok', conversiones: 'ok', banner: 'ok', consentv2: 'ok', contacto: 'ok' });
  assert.match(r.comprobaciones[1].detalle, /Google Ads y Meta/);
  assert.equal(r.nivel, 'bien');
});

test('medicion: píxel sin permiso y web sin nada', async () => {
  const r = await medicion('https://a.es/', web(`<script async src="https://www.googletagmanager.com/gtag/js?id=G-XYZ9876543"></script><script>fbq('init','123')</script>`));
  assert.equal(r.nivel, 'permiso');
  assert.equal(r.causas[0], 'consentv2');
  const ciego = await medicion('https://a.es/', web('<p>Hola</p>'));
  assert.equal(ciego.nivel, 'ciego');
  assert.equal(ciego.comprobaciones.find((c) => c.id === 'consentv2')!.estado, 'nc');
  const conBanner = await medicion('https://a.es/', web(`<script src="https://consent.cookiebot.com/uc.js"></script><script>gtag('config','G-XYZ9876543')</script>`));
  assert.equal(conBanner.comprobaciones.find((c) => c.id === 'consentv2')!.estado, 'nc');
});
