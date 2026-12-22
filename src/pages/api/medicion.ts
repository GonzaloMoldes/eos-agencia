// POST /api/medicion/ — test de medición de anuncios (ver src/lib/herramienta/api.ts).
import { analizar } from '../../lib/medicion/analizar';
import { normalizarPagina } from '../../lib/visibilidad/red';
import { crearApi } from '../../lib/herramienta/api';

export const prerender = false;
export const POST = crearApi({
  nombre: 'test de medición de anuncios',
  normalizar: normalizarPagina,
  analizar,
  etiqueta: (r) => r.dominio,
  filas: (r) => [['Página', r.url]],
  aviso: 'Hemos leído el código de la página y de tu Google Tag Manager, sin ejecutarlo. Lo que está configurado dentro de Google Analytics o de las plataformas de anuncios no se ve desde fuera.',
});
