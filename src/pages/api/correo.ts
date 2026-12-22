// POST /api/correo/ — test de correo: SPF, DKIM y DMARC (ver src/lib/herramienta/api.ts).
import { analizar, dominioDe } from '../../lib/correo/analizar';
import { crearApi } from '../../lib/herramienta/api';

export const prerender = false;
export const POST = crearApi({
  nombre: 'test de correo',
  normalizar: dominioDe,
  analizar: (d) => analizar(d),
  etiqueta: (r) => r.etiqueta,
  aviso: 'Hemos consultado los registros públicos de tu dominio. No hemos enviado ningún correo ni revisado el contenido de tus envíos, tu lista de contactos o tu herramienta de newsletter.',
});
