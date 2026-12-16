// Copy: borrador propio (PROPUESTA, sin publicar; pendiente de revisión del equipo).
// Nombre comercial: «Campañas de proximidad» (la URL mantiene «publicidad-exterior»,
// que es lo que se busca).
// Enfoque: campaña local 360 = publicidad exterior cerca del negocio + SEO local +
// anuncios online en la misma zona, medido en conjunto.
// Keyword principal: publicidad exterior local / publicidad local para negocios.
// Secundarias: mupis y vallas cerca de tu negocio, SEO local, Google Business Profile,
// anuncios geolocalizados, campaña de apertura, marketing local.
// PENDIENTE de confirmar con el proveedor de soportes: tipos, cobertura en
// localidades pequeñas, mínimos y plazos. La cifra de «más de 2.000 puntos» la da el equipo.
import type { PaginaServicio } from '../tipos';

export const pagina: PaginaServicio = {
  slug: 'publicidad-exterior',
  title: 'Campañas de proximidad: publicidad exterior y local | EOS Studio',
  description: 'Campañas de proximidad: publicidad exterior cerca de tu negocio, SEO local y anuncios en tu zona. Más de 2.000 puntos de publicidad en toda España, medidos en conjunto.',
  escena: 'publicidad-exterior',
  hero: {
    h1: 'Que te vean en la calle y <em>te encuentren en Google</em>',
    subtitulo: 'Campañas de proximidad: publicidad exterior + SEO local + anuncios en tu zona',
    intro: [
      'Ponemos tu marca en mupis, vallas y pantallas cerca de tu negocio, con una red de más de 2.000 puntos de publicidad en toda España.',
      'Y nos aseguramos de que, cuando alguien te vea y te busque, encuentre tu ficha de Google cuidada, buenas reseñas y anuncios tuyos en el móvil. Una sola campaña de proximidad, en tu zona, medida de principio a fin.',
    ],
    cta: 'Pide una propuesta para tu zona',
  },
  bloques: [
    {
      tipo: 'problema',
      titulo: 'Un cartel sin Google detrás <em>es dinero a medias</em>',
      intro: 'Quien ve tu publicidad en la calle casi nunca escanea un QR. Te busca después: por tu nombre o con un «cerca de mí». Ahí se decide si la campaña da clientes.',
      puntos: [
        'Inviertes en carteles o folletos, pero tu ficha de Google tiene pocas reseñas, fotos antiguas o el horario mal.',
        'Haces anuncios online para toda la provincia cuando tus clientes están a diez minutos de tu local.',
        'Abres un local nuevo y en el barrio aún no saben que existes.',
        'Has hecho publicidad exterior alguna vez y no supiste qué te aportó.',
      ],
    },
    {
      tipo: 'formula',
      titulo: 'No vendemos carteles sueltos. <em>Los conectamos con tu marketing local.</em>',
      texto: 'Combinamos **publicidad exterior cerca de tu negocio, SEO local y anuncios en la misma zona** para que cada impacto en la calle tenga continuidad en el móvil.',
      formula: ['Calle', 'Google', 'Anuncios'],
      resultado: 'Clientes en tu zona',
      cierre: 'Te ven, te buscan y te encuentran.',
      cta: 'Quiero una campaña de proximidad',
    },
    {
      tipo: 'enfoque',
      titulo: 'Tres piezas que trabajan <em>en el mismo radio</em>',
      intro: 'Definimos el área donde están tus clientes y concentramos ahí la inversión, en lugar de repartirla por toda la ciudad o la provincia.',
      items: [
        { t: 'Publicidad exterior cerca de ti', d: 'Mupis, marquesinas, vallas y pantallas digitales en las calles y zonas de paso de tu barrio o tu ciudad, elegidos de una red de más de 2.000 puntos.' },
        { t: 'SEO local', d: 'Ficha de Google Business Profile completa, reseñas, fotos y página de tu ubicación, para aparecer en el mapa y en las búsquedas «cerca de mí».' },
        { t: 'Anuncios en tu zona', d: 'Google Ads y Meta Ads limitados a unos kilómetros de tu negocio, para volver a impactar en el móvil a quien ya ha visto tu cartel.' },
      ],
    },
    {
      tipo: 'mapa',
      titulo: 'Más de 2.000 puntos <em>repartidos por toda España</em>',
      intro: 'Vallas, mupis, marquesinas y pantallas en capitales, ciudades medianas y zonas de paso. Dinos dónde está tu negocio y te enviamos los soportes disponibles a tu alrededor.',
      cifras: [
        { t: '+2.000', d: 'puntos de publicidad exterior en nuestra red.' },
        { t: '3', d: 'piezas en el mismo radio: calle, Google y anuncios en tu zona.' },
        { t: '1', d: 'solo equipo para ubicaciones, diseño, instalación y medición.' },
      ],
    },
    {
      tipo: 'proceso',
      titulo: 'Cómo trabajamos: <em>primero la base, después la calle</em>',
      pasos: [
        { t: 'Preparamos tu presencia local', d: 'Ponemos al día tu ficha de Google, tus reseñas y tu web, y dejamos lista la medición. Así nadie llega a una ficha descuidada.' },
        { t: 'Elegimos zona y soportes', d: 'Te proponemos ubicaciones cerca de tu negocio con su formato, fechas y coste, y el radio de los anuncios online.' },
        { t: 'Lanzamos la campaña', d: 'Diseño adaptado a cada soporte, impresión, instalación con fotos de cada punto y anuncios online activos en la misma zona y las mismas fechas.' },
        { t: 'Medimos el resultado', d: 'Comparamos llamadas, solicitudes de ruta, búsquedas de tu marca y contactos antes y durante la campaña, y te lo contamos en un informe.' },
      ],
      cta: 'Solicita tu propuesta',
    },
    {
      tipo: 'paraQuien',
      titulo: 'Para negocios con <em>local físico</em>',
      intro: 'Funciona especialmente bien si:',
      puntos: [
        'Abres un local, una clínica, un gimnasio o una franquicia y necesitas que la zona se entere.',
        'Tienes varios puntos de venta y quieres campañas coordinadas en cada ciudad.',
        'Lanzas una promoción o una temporada con fechas concretas.',
        'Tus clientes vienen de un área cercana: barrio, ciudad o comarca.',
      ],
    },
    {
      tipo: 'beneficios',
      titulo: 'Lo que ganas con <em>una campaña de proximidad</em>',
      items: [
        { t: 'Cada euro en la calle rinde más', d: 'Quien te ve y te busca encuentra una ficha cuidada, buenas reseñas y un anuncio tuyo, en lugar de a tu competencia.' },
        { t: 'Inversión concentrada', d: 'Todo el presupuesto se queda en el radio donde están tus clientes, sin impactos que nunca van a venir.' },
        { t: 'Resultados que se pueden ver', d: 'Llamadas, rutas hacia tu local, búsquedas de tu marca y contactos de la zona, comparados con el periodo anterior.' },
      ],
    },
    {
      tipo: 'garantias',
      titulo: 'Campañas de proximidad <em>sin sorpresas</em>',
      puntos: [
        { t: 'Propuesta por escrito', d: 'cada ubicación con su formato, fechas y coste, y el plan online, antes de contratar.' },
        { t: 'Prueba de instalación', d: 'fotos de cada soporte colocado y de su estado durante la campaña.' },
        { t: 'Costes separados', d: 'soportes, producción, inversión en anuncios y gestión, detallados en el presupuesto.' },
        { t: 'Cuentas a tu nombre', d: 'tu ficha de Google y tus cuentas publicitarias son tuyas, antes y después de la campaña.' },
      ],
    },
    {
      tipo: 'cta',
      titulo: 'Pide una <em>propuesta para tu zona</em>',
      texto: 'Dinos dónde está tu negocio, qué quieres anunciar y en qué fechas. Te enviamos los soportes disponibles cerca de ti y un plan para Google y redes, sin compromiso.',
      boton: 'Solicitar mi propuesta',
    },
  ],
  faq: {
    titulo: 'Preguntas frecuentes sobre campañas de proximidad',
    preguntas: [
      { p: '¿Por qué combinar publicidad exterior con SEO local?', r: 'Porque la mayoría de la gente que ve un cartel no actúa en ese momento: te busca después en Google o en el mapa. Si tu ficha está incompleta o tiene pocas reseñas, parte de lo invertido en la calle se pierde. Por eso preparamos primero tu presencia local y después lanzamos la campaña.' },
      { p: '¿Tenéis soportes cerca de mi negocio?', r: 'Trabajamos con una red de más de 2.000 puntos de publicidad repartidos por el territorio español. Dinos la dirección de tu negocio y te decimos qué hay disponible en tu zona y en las fechas que necesitas.' },
      { p: '¿Qué es una campaña de proximidad?', r: 'Es una campaña que concentra toda la inversión en la zona donde están tus clientes: publicidad exterior cerca de tu negocio (mupis, marquesinas, vallas o pantallas), tu ficha de Google y tus reseñas al día, y anuncios en Google y redes sociales limitados a unos kilómetros de tu local. Las tres piezas se lanzan juntas y se miden juntas.' },
      { p: '¿Cuánto cuesta una campaña de proximidad?', r: 'Depende del número de soportes, del formato, de la zona y de la duración, además de la inversión en anuncios online. Por eso trabajamos con propuestas a medida: te enviamos opciones con su coste para que elijas.' },
      { p: '¿Cuánto dura una campaña?', r: 'La publicidad exterior suele contratarse por catorcenas (periodos de dos semanas) o por meses. La preparación de tu ficha de Google y tu web se hace antes y sigue sumando cuando la campaña termina.' },
      { p: '¿Cómo se mide el resultado?', r: 'Comparamos los datos de tu ficha de Google (llamadas, solicitudes de ruta y visitas), las búsquedas de tu marca y los contactos de la zona antes y durante la campaña. Si quieres, añadimos códigos QR o códigos promocionales en los soportes.' },
      { p: '¿Os encargáis del diseño y la instalación?', r: 'Sí. Adaptamos la creatividad a cada formato, gestionamos la impresión y coordinamos la instalación. Recibes fotos de cada soporte colocado.' },
    ],
  },
};
