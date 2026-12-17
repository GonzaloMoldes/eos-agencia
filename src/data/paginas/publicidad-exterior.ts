// Copy: borrador propio (publicado; pendiente de revisión del equipo).
// Nombre comercial: «Campañas de proximidad» (la URL mantiene «publicidad-exterior»,
// que es lo que se busca).
// Enfoque: «valla conectada» = exterior cerca del negocio + QR con landing por valla +
// remarketing con consentimiento y anuncios en la zona + SEO local + seguimiento de
// contactos. Solo lo que se entrega hoy (el sistema propio de escaneos está por construir).
// Keyword principal: publicidad exterior local / publicidad local para negocios.
// Secundarias: mupis y vallas cerca de tu negocio, SEO local, Google Business Profile,
// anuncios geolocalizados, campaña de apertura, marketing local.
// PENDIENTE de confirmar con el proveedor de soportes: tipos, cobertura en
// localidades pequeñas, mínimos y plazos. La cifra de «más de 2.000 puntos» la da el equipo.
import type { PaginaServicio } from '../tipos';

export const pagina: PaginaServicio = {
  slug: 'publicidad-exterior',
  title: 'Campañas de proximidad y publicidad exterior | EOS Studio',
  precioDesde: 230,
  description: 'Vallas y pantallas cerca de tu negocio, conectadas con el móvil: QR con tu oferta, anuncios a quien te ha visto y resultados medidos por soporte.',
  escena: 'publicidad-exterior',
  hero: {
    h1: 'Que te vean en la calle y <em>te vuelvan a ver en el móvil</em>',
    subtitulo: 'Campañas de proximidad: vallas y pantallas conectadas con tus anuncios, tu Google y tus contactos',
    intro: [
      'Ponemos tu marca en vallas, mupis y pantallas digitales cerca de tu negocio, con una red de más de 2.000 puntos de publicidad en toda España.',
      'Y hacemos que tu anuncio no se quede en la calle: quien lo escanea ve tu oferta en el móvil, vuelve a encontrarte en Instagram y Google los días siguientes y, si te deja sus datos, entra en tu lista con seguimiento. Al final sabes qué te ha traído cada valla y cada pantalla.',
    ],
    cta: 'Pide una propuesta para tu zona',
  },
  bloques: [
    {
      tipo: 'problema',
      titulo: 'Una valla o una pantalla que no puedes medir <em>es dinero a medias</em>',
      intro: 'La publicidad exterior funciona: se ve, no se puede bloquear y está en el camino de tu cliente. El problema es lo que pasa después.',
      puntos: [
        'La gente ve tu anuncio en la calle, le interesa… y a los cinco minutos se ha olvidado.',
        'Pagas la campaña y no sabes cuántos clientes te ha traído ni qué ubicación ha funcionado mejor.',
        'Quien te busca después encuentra una ficha de Google con pocas reseñas o datos desactualizados.',
        'Los contactos que llegan no tienen seguimiento y se pierden cuando termina la campaña.',
      ],
    },
    {
      tipo: 'formula',
      titulo: 'No vendemos carteles sueltos. <em>Conectamos la calle con el móvil.</em>',
      texto: 'Cada valla y cada pantalla lleva su propia **página con tu oferta**, tus **anuncios en el móvil** y un **seguimiento** para quien deja sus datos. Así un impacto en la calle se convierte en una conversación que continúa.',
      formula: ['Valla o pantalla', 'Móvil', 'Seguimiento'],
      resultado: 'Clientes medidos',
      cierre: 'Te ven, te vuelven a ver y te eligen.',
      cta: 'Quiero una campaña de proximidad',
    },
    {
      tipo: 'enfoque',
      titulo: 'Cómo una valla o una pantalla <em>se convierte en clientes</em>',
      intro: 'Todo ocurre en el radio donde están tus clientes y en las mismas fechas, para que cada pieza refuerce a la anterior.',
      items: [
        { t: 'Tu anuncio, cerca de tu negocio', d: 'Vallas, mupis, marquesinas y pantallas digitales en las calles y zonas de paso de tu barrio o tu ciudad, elegidas de una red de más de 2.000 puntos.' },
        { t: 'Pantallas que cambian contigo', d: 'En las pantallas digitales tu anuncio cambia según la hora, el día o la oferta, y la campaña puede estar en la calle en pocos días.' },
        { t: 'Escanean y ven tu oferta', d: 'Cada soporte lleva un QR que abre una página con la misma imagen que vio en la calle y tu oferta. Quien la ha visto la reconoce al instante.' },
        { t: 'Te vuelven a ver en el móvil', d: 'Quien escanea y da su permiso, y la gente de la zona del soporte, ve tus anuncios en Instagram, Facebook, Google y YouTube durante los días siguientes.' },
        { t: 'Te encuentran cuando te buscan', d: 'Tu ficha de Google, tus reseñas y tu web, al día antes de salir a la calle, para quien te busca por tu nombre o con un «cerca de mí».' },
        { t: 'Ningún contacto se pierde', d: 'Quien deja sus datos para la oferta entra en tu lista con un seguimiento automático por email o WhatsApp. La campaña sigue rindiendo cuando termina.' },
      ],
    },
    {
      tipo: 'mapa',
      titulo: 'Más de 2.000 puntos <em>repartidos por toda España</em>',
      intro: 'Vallas, mupis, marquesinas y pantallas digitales en capitales, centros comerciales, ciudades medianas y zonas de paso. Dinos dónde está tu negocio y te enviamos los soportes disponibles a tu alrededor.',
      cifras: [
        { t: '+2.000', d: 'puntos de publicidad exterior en nuestra red.' },
        { t: 'QR', d: 'en cada soporte, con su propia página y su oferta, para saber qué te trae cada valla y cada pantalla.' },
        { t: '1', d: 'solo equipo para ubicaciones, diseño, instalación, anuncios y medición.' },
      ],
    },
    {
      tipo: 'planes',
      titulo: 'Precios claros <em>por emplazamiento</em>',
      intro: 'Pagas cada valla, mupi o pantalla por meses, y la creatividad una sola vez. Sin sorpresas.',
      planes: [
        {
          nombre: 'Emplazamiento', precio: '230 €', periodo: '/mes',
          paraQuien: 'Por cada valla, mupi o pantalla de nuestra red que elijas.',
          objetivo: 'que tu marca esté a la vista cerca de tu negocio durante toda la campaña.',
          incluye: [
            'Un soporte en la ubicación que elijas.',
            'Propuesta de ubicaciones cerca de tu negocio, con su formato y fechas.',
            'Fotos del soporte colocado.',
          ],
          condiciones: 'Precio por emplazamiento y mes.',
        },
        {
          nombre: 'Creatividad, impresión y colocación', precio: '260 €', periodo: 'pago único',
          paraQuien: 'Para poner tu anuncio en el emplazamiento, listo para la calle.',
          objetivo: 'un anuncio adaptado al formato, impreso e instalado sin que tengas que coordinar nada.',
          incluye: [
            'Diseño de la creatividad adaptada al formato.',
            'Impresión del anuncio.',
            'Colocación en el soporte.',
          ],
          condiciones: 'Se paga una vez por cada creatividad que se instala.',
        },
      ],
      nota: 'Precios sin IVA. Ejemplo: un emplazamiento durante un mes, con su creatividad, son 490 € + IVA. Los anuncios en Google y redes de la misma zona se presupuestan aparte, y su inversión la pagas directamente a cada plataforma.',
    },
    {
      tipo: 'proceso',
      titulo: 'Cómo trabajamos: <em>de la calle al móvil</em>',
      pasos: [
        { t: 'Preparamos la base', d: 'Ponemos al día tu ficha de Google y creamos la página de la oferta para cada soporte, con su medición y su aviso de privacidad.' },
        { t: 'Elegimos zona y soportes', d: 'Te proponemos ubicaciones cerca de tu negocio con su formato, fechas y coste, y el plan de anuncios en el móvil.' },
        { t: 'Lanzamos calle y móvil a la vez', d: 'Instalamos los soportes con su QR (con fotos de cada punto) y activamos los anuncios en la zona y para quien escanea.' },
        { t: 'Seguimos y medimos', d: 'Los contactos reciben su seguimiento y tú, un informe por soporte: escaneos, contactos, búsquedas de tu marca y llamadas.' },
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
      titulo: 'Lo que ganas con <em>vallas y pantallas conectadas</em>',
      items: [
        { t: 'Tu anuncio trabaja más días', d: 'Quien lo ha visto en la calle vuelve a encontrarte en el móvil, cuando está en casa y tiene tiempo de decidir.' },
        { t: 'Sabes qué te trae cada soporte', d: 'Escaneos, contactos y ventas por ubicación. La siguiente campaña se decide con datos, no por intuición.' },
        { t: 'Clientes que se quedan', d: 'Los contactos pasan a tu lista con seguimiento, así que la inversión sigue rindiendo cuando la campaña termina.' },
      ],
    },
    {
      tipo: 'garantias',
      titulo: 'Campañas de proximidad <em>sin sorpresas</em>',
      puntos: [
        { t: 'Propuesta por escrito', d: 'cada ubicación con su formato, fechas y coste, y la inversión en anuncios, antes de contratar.' },
        { t: 'Prueba de instalación', d: 'fotos de cada soporte colocado y de su estado durante la campaña.' },
        { t: 'Con permiso, siempre', d: 'solo volvemos a mostrar anuncios a quien lo ha aceptado, de acuerdo con la normativa de protección de datos.' },
        { t: 'Tus datos y tus cuentas', d: 'los contactos, tu ficha de Google y tus cuentas publicitarias son tuyos, antes y después de la campaña.' },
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
      { p: '¿Qué es una campaña de proximidad?', r: 'Es una campaña que concentra la inversión en la zona donde están tus clientes y conecta la calle con el móvil: vallas, mupis o pantallas digitales cerca de tu negocio, una página con tu oferta para quien escanea, anuncios en redes y Google en la misma zona, tu ficha de Google al día y seguimiento de los contactos. Todo se lanza y se mide junto.' },
      { p: '¿Podéis mostrar anuncios a quien ha visto mi valla o mi pantalla?', r: 'A quien escanea el QR y da su permiso, sí: le volvemos a mostrar tus anuncios en Instagram, Facebook, Google o YouTube durante los días siguientes. Además, anunciamos tu oferta a la gente que está en la zona del soporte durante la campaña. Lo que nadie puede saber es quién ha mirado tu anuncio sin interactuar, y desconfía de quien te lo prometa.' },
      { p: '¿Cómo sé qué me ha traído cada valla o pantalla?', r: 'Cada soporte tiene su propio QR y su página, así que medimos escaneos, contactos y ventas por ubicación. Lo completamos con las llamadas y las rutas de tu ficha de Google y las búsquedas de tu marca en la zona, comparadas con el periodo anterior.' },
      { p: '¿Qué ventajas tienen las pantallas digitales frente a las vallas?', r: 'Las pantallas permiten cambiar el anuncio según la hora o el día (desayunos por la mañana, ofertas el fin de semana), lanzar la campaña en pocos días y sin impresión, y probar varios mensajes. Las vallas y los mupis dan presencia fija y continua. Muchas campañas combinan las dos.' },
      { p: '¿Tenéis soportes cerca de mi negocio?', r: 'Trabajamos con una red de más de 2.000 puntos de publicidad repartidos por el territorio español. Dinos la dirección de tu negocio y te decimos qué hay disponible en tu zona y en las fechas que necesitas.' },
      { p: '¿Cuánto cuesta una campaña de proximidad?', r: 'Cada emplazamiento cuesta 230 € al mes, y la creatividad, la impresión y la colocación, 260 € en un único pago, más IVA en ambos casos. Por ejemplo, un emplazamiento durante un mes son 490 € + IVA. Los anuncios en Google y redes de la misma zona se presupuestan aparte, según la inversión que quieras hacer.' },
      { p: '¿Cuánto dura una campaña?', r: 'La publicidad exterior suele contratarse por catorcenas (periodos de dos semanas) o por meses. Los anuncios en el móvil y el seguimiento de los contactos continúan unas semanas más para aprovechar a quien ya te ha visto.' },
      { p: '¿Os encargáis del diseño y la instalación?', r: 'Sí. Adaptamos la creatividad a cada formato, creamos la página de la oferta, gestionamos la impresión y coordinamos la instalación. Recibes fotos de cada soporte colocado.' },
    ],
  },
};
