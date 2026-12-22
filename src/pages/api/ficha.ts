// POST /api/ficha/ — test de ficha de producto (ver src/lib/herramienta/api.ts).
import { analizar } from '../../lib/ficha/analizar';
import { normalizarPagina } from '../../lib/visibilidad/red';
import { crearApi } from '../../lib/herramienta/api';

export const prerender = false;
export const POST = crearApi({
  nombre: 'test de ficha de producto',
  normalizar: normalizarPagina,
  analizar,
  etiqueta: (r) => r.producto || r.dominio,
  filas: (r) => [['Ficha', r.url]],
  aviso: 'Hemos mirado la ficha desde fuera, como un navegador que no ejecuta JavaScript. No hemos entrado en el carrito ni en el pago, ni valorado tus fotos o tu precio frente a la competencia.',
});
