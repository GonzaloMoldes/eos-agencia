// Copy: borrador propio (PROPUESTA, sin publicar; pendiente de revisión del equipo).
// Keyword principal: agencia de publicidad exterior.
// Secundarias: vallas publicitarias, mupis, publicidad en marquesinas, publicidad
// en centros comerciales, DOOH (pantallas digitales), publicidad en transporte.
// PENDIENTE de confirmar con el proveedor de soportes: tipos exactos, cobertura
// por provincias y plazos. La cifra de «más de 2.000 puntos» la da el equipo.
import type { PaginaServicio } from '../tipos';

export const pagina: PaginaServicio = {
  slug: 'publicidad-exterior',
  title: 'Publicidad exterior: vallas, mupis y pantallas en toda España | EOS Studio',
  description: 'Campañas de publicidad exterior con más de 2.000 puntos en todo el territorio español: vallas, mupis, marquesinas y pantallas digitales, conectadas con tu marketing online.',
  escena: 'publicidad-exterior',
  hero: {
    h1: 'Publicidad exterior en <em>más de 2.000 puntos</em> de toda España',
    intro: [
      'Vallas, mupis, marquesinas y pantallas digitales en la calle, en centros comerciales y en zonas de paso, para que tu marca se vea donde está tu cliente.',
      'Elegimos las ubicaciones contigo, nos encargamos de la producción y la instalación, y conectamos la campaña con tu web, tus anuncios online y tu CRM para saber qué está aportando.',
    ],
    cta: 'Pide una propuesta de ubicaciones',
  },
  bloques: [
    {
      tipo: 'problema',
      titulo: 'Todo el mundo compite en la pantalla del móvil. <em>La calle sigue ahí</em>',
      intro: 'Pocas agencias de marketing digital ofrecen publicidad exterior. Y muchas marcas la descartan porque la ven cara, difícil de gestionar o imposible de medir.',
      puntos: [
        'Tus anuncios online compiten con cientos de marcas en el mismo móvil y cada clic es más caro.',
        'Abres una tienda, lanzas un producto o llegas a una ciudad nueva y necesitas que se note.',
        'Has hecho exterior alguna vez, pero no supiste qué aportó a las ventas.',
        'Gestionar soportes, diseño, impresión e instalación con varios proveedores te quita tiempo.',
      ],
    },
    {
      tipo: 'enfoque',
      titulo: 'Soportes para cada objetivo, <em>en todo el territorio</em>',
      intro: 'Trabajamos con una red de más de 2.000 puntos de publicidad repartidos por España. Te proponemos la combinación que encaja con tu público, tu zona y tu presupuesto.',
      items: [
        { t: 'Vallas publicitarias', d: 'Gran formato en accesos a ciudades, carreteras y zonas de mucho tráfico para campañas de notoriedad.' },
        { t: 'Mupis y marquesinas', d: 'Formato a pie de calle, a la altura de los ojos, ideal para comercio local, aperturas y promociones de barrio.' },
        { t: 'Pantallas digitales (DOOH)', d: 'Anuncios en pantallas que permiten cambiar la creatividad por horario o día y lanzar campañas en pocos días.' },
        { t: 'Centros comerciales y zonas de paso', d: 'Presencia donde la gente ya está comprando, cerca del punto de venta.' },
        { t: 'Exterior conectado con digital', d: 'Códigos QR, landings propias y campañas online en la misma zona para medir visitas, búsquedas y contactos.' },
      ],
    },
    {
      tipo: 'paraQuien',
      titulo: 'Publicidad exterior para <em>marcas que quieren que se las vea</em>',
      intro: 'Te podemos ayudar si:',
      puntos: [
        'Abres una tienda, una clínica o una franquicia y quieres darte a conocer en la zona.',
        'Lanzas un producto o una campaña y quieres sumar presencia física a la digital.',
        'Tienes varios puntos de venta y necesitas campañas coordinadas en distintas ciudades.',
        'Organizas un evento, una feria o una promoción con fecha concreta.',
      ],
    },
    {
      tipo: 'proceso',
      titulo: 'Cómo trabajamos: <em>del mapa a la calle</em>',
      pasos: [
        { t: 'Definimos objetivo y zona', d: 'Qué quieres conseguir, a quién quieres llegar, en qué ciudades o barrios y durante cuánto tiempo.' },
        { t: 'Te proponemos ubicaciones', d: 'Seleccionamos soportes de nuestra red con su ubicación, formato, fechas disponibles y coste, para que decidas con todo delante.' },
        { t: 'Creatividad, producción e instalación', d: 'Adaptamos el diseño a cada formato, gestionamos la impresión y coordinamos la instalación. Recibes fotos de cada soporte colocado.' },
        { t: 'Medimos el impacto', d: 'Cruzamos la campaña con códigos QR, búsquedas de marca, visitas a la web y contactos en las zonas activas, y te lo contamos en un informe.' },
      ],
      cta: 'Solicita tu propuesta',
    },
    {
      tipo: 'beneficios',
      titulo: 'Lo que ganas con <em>una campaña en la calle</em>',
      items: [
        { t: 'Notoriedad que no se salta', d: 'Un anuncio exterior no se puede bloquear ni pasar con el dedo. Está ahí cada día, en el camino de tu cliente.' },
        { t: 'Más rendimiento en lo digital', d: 'Quien te ha visto en la calle te busca después. Las campañas online en la misma zona suelen funcionar mejor.' },
        { t: 'Un solo equipo para todo', d: 'Ubicaciones, diseño, producción, instalación y medición con un único interlocutor, conectado con el resto de tu marketing.' },
      ],
    },
    {
      tipo: 'garantias',
      titulo: 'Publicidad exterior <em>sin sorpresas</em>',
      puntos: [
        { t: 'Propuesta por escrito', d: 'cada ubicación con su formato, fechas y coste antes de contratar nada.' },
        { t: 'Prueba de instalación', d: 'fotos de cada soporte colocado y del estado durante la campaña.' },
        { t: 'Costes separados', d: 'alquiler de soportes, producción y gestión, detallados en el presupuesto.' },
        { t: 'Medición acordada', d: 'antes de empezar decidimos juntos cómo vamos a medir el resultado.' },
      ],
    },
    {
      tipo: 'cta',
      titulo: 'Pide una <em>propuesta de ubicaciones</em>',
      texto: 'Cuéntanos qué quieres anunciar, en qué zonas y en qué fechas. Te enviamos una selección de soportes disponibles con su coste, sin compromiso.',
      boton: 'Solicitar mi propuesta',
    },
  ],
  faq: {
    titulo: 'Preguntas frecuentes sobre publicidad exterior',
    preguntas: [
      { p: '¿Cuánto cuesta una campaña de publicidad exterior?', r: 'Depende del formato, la ciudad, la ubicación y la duración. Un mupi en una calle de barrio no cuesta lo mismo que una valla en el acceso a una gran ciudad. Por eso trabajamos con propuestas a medida: te enviamos los soportes disponibles con su coste para que elijas.' },
      { p: '¿En qué zonas tenéis soportes?', r: 'Contamos con una red de más de 2.000 puntos de publicidad repartidos por el territorio español. Cuéntanos qué zonas te interesan y te decimos qué hay disponible en las fechas que necesitas.' },
      { p: '¿Cuánto tiempo dura una campaña?', r: 'Lo habitual es contratar por catorcenas (periodos de dos semanas) o por meses. En pantallas digitales hay más flexibilidad y se pueden hacer campañas más cortas.' },
      { p: '¿Os encargáis del diseño y la impresión?', r: 'Sí. Adaptamos la creatividad a cada formato, gestionamos la producción y coordinamos la instalación. Si ya tienes el diseño, lo preparamos para cada soporte.' },
      { p: '¿Se puede medir la publicidad exterior?', r: 'No como un clic, pero sí mucho más de lo que se cree: códigos QR y landings propias, búsquedas de tu marca, visitas a la web y contactos desde las zonas donde está la campaña. Lo acordamos antes de empezar.' },
      { p: '¿Con cuánta antelación hay que reservar?', r: 'Cuanto antes, mejor: las ubicaciones más buscadas se reservan con semanas de antelación, sobre todo en campañas de temporada. Con un mes de margen solemos tener buenas opciones.' },
    ],
  },
};
