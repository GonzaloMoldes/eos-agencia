// Copy: borrador propio (pendiente de revisión del equipo).
// Keyword principal: agencia de publicidad digital / paid media.
// Secundarias: gestión de Google Ads, campañas en Meta Ads (Facebook e Instagram),
// publicidad en LinkedIn Ads, campañas B2B, Performance Max, remarketing.
import type { PaginaServicio } from '../tipos';

export const pagina: PaginaServicio = {
  slug: 'publicidad-digital',
  title: 'Publicidad digital: Google, Meta y LinkedIn Ads | EOS Studio',
  description: 'Gestión de campañas en Google Ads, Meta Ads y LinkedIn Ads medidas desde el primer euro. Cuentas a tu nombre, inversión separada de honorarios y sin permanencia.',
  escena: 'publicidad-digital',
  precioDesde: 390,
  hero: {
    h1: 'Publicidad digital en Google, Meta y LinkedIn <em>medida desde el primer euro</em>',
    intro: [
      'Creamos y gestionamos campañas de pago que llevan a tu web a las personas que ya están buscando lo que vendes o encajan con tu cliente ideal.',
      'Cada euro invertido se mide hasta el contacto o la venta. Las cuentas son tuyas, la inversión publicitaria va aparte de nuestros honorarios y cada mes sabes qué ha funcionado y qué haremos después.',
    ],
    cta: 'Pide una revisión de tus campañas',
  },
  bloques: [
    {
      tipo: 'problema',
      titulo: '¿Inviertes en anuncios pero <em>no sabes qué te devuelven</em>?',
      intro: 'La publicidad digital da resultados rápidos cuando está bien planteada. Mal configurada, es la forma más rápida de gastar presupuesto sin aprender nada.',
      puntos: [
        'Recibes clics, pero pocos contactos o ventas, y no sabes en qué paso se pierden.',
        'No tienes claro cuánto te cuesta cada cliente ni qué campaña lo ha traído.',
        'La agencia anterior gestionaba las cuentas a su nombre o no te daba acceso a los datos.',
        'Tus campañas llevan meses igual: mismos anuncios, mismas audiencias, sin pruebas ni mejoras.',
      ],
    },
    {
      tipo: 'enfoque',
      titulo: 'Un canal para cada objetivo, <em>una sola estrategia</em>',
      intro: 'Elegimos dónde invertir según tu cliente y tu objetivo, no según la moda. Y conectamos las campañas con tu SEO y tu CRM para que lo pagado y lo orgánico sumen.',
      items: [
        { t: 'Google Ads', d: 'Búsqueda, Shopping, Performance Max y YouTube para aparecer justo cuando alguien busca lo que ofreces.' },
        { t: 'Meta Ads (Facebook e Instagram)', d: 'Campañas para generar demanda, captar contactos y recuperar a quien ya visitó tu web, con creatividades pensadas para cada fase.' },
        { t: 'LinkedIn Ads', d: 'Publicidad B2B segmentada por sector, cargo y tamaño de empresa para llegar a quien decide la compra.' },
        { t: 'Medición de conversiones', d: 'Etiquetado, eventos y conversiones conectadas con tu CRM para optimizar por contactos y ventas, no por clics.' },
        { t: 'Remarketing y automatización', d: 'Los contactos que llegan de las campañas entran en flujos de seguimiento para que ninguna oportunidad se quede a medias.' },
      ],
    },
    {
      tipo: 'paraQuien',
      titulo: 'Campañas de pago para <em>pymes, ecommerce y empresas B2B</em>',
      intro: 'Te podemos ayudar si:',
      puntos: [
        'Necesitas contactos o ventas a corto plazo mientras el SEO coge fuerza.',
        'Tienes una tienda online y quieres que tus productos aparezcan en Google Shopping y en redes sociales.',
        'Vendes a empresas y quieres llegar a perfiles concretos en LinkedIn.',
        'Ya inviertes en anuncios y quieres una segunda opinión independiente antes de seguir.',
      ],
    },
    {
      tipo: 'planes',
      titulo: 'Planes de gestión de publicidad <em>según tus canales</em>',
      intro: 'Nuestros honorarios por la gestión. La inversión en anuncios la pagas directamente a Google, Meta o LinkedIn, con tu tarjeta y en tus cuentas.',
      planes: [
        {
          nombre: 'Ads Esencial', precio: 'desde 390 €', periodo: '/mes',
          paraQuien: 'Para negocios que empiezan con publicidad de pago o quieren ordenar una sola plataforma.',
          objetivo: 'tener una campaña bien construida, medida y en mejora continua.',
          incluye: [
            'Una plataforma: Google Ads, Meta Ads o LinkedIn Ads.',
            'Revisión inicial de la cuenta o creación desde cero.',
            'Estructura de campañas, palabras clave o audiencias.',
            'Redacción de anuncios y propuesta de creatividades.',
            'Configuración de conversiones.',
            'Optimización mensual de pujas, anuncios y presupuesto.',
            'Informe mensual.',
          ],
          condiciones: 'Pensado para inversiones publicitarias de hasta 2.000 € al mes.',
        },
        {
          nombre: 'Ads Crecimiento', precio: 'desde 690 €', periodo: '/mes', destacado: true, cinta: 'Lo más contratado',
          paraQuien: 'Para empresas que quieren combinar buscadores y redes sociales con una estrategia común.',
          objetivo: 'repartir la inversión entre canales según el coste real por contacto o venta.',
          base: 'Todo lo del Plan Esencial, más:',
          incluye: [
            'Hasta dos plataformas coordinadas.',
            'Campañas de remarketing.',
            'Pruebas A/B de anuncios y páginas de destino.',
            'Recomendaciones de mejora para tus landings.',
            'Conexión de conversiones con tu CRM.',
            'Reunión mensual de resultados.',
          ],
          condiciones: 'Pensado para inversiones publicitarias de hasta 6.000 € al mes.',
        },
        {
          nombre: 'Ads Expert', precio: 'desde 1.190 €', periodo: '/mes',
          paraQuien: 'Para empresas con varias líneas de negocio, mercados o inversiones publicitarias altas.',
          objetivo: 'escalar la inversión sin perder rentabilidad.',
          base: 'Todo lo del Plan Crecimiento, más:',
          incluye: [
            'Google, Meta y LinkedIn gestionados en conjunto.',
            'Estrategia por embudo: captación, consideración y conversión.',
            'Feeds de producto y Performance Max para ecommerce.',
            'Dashboard de rendimiento en tiempo real.',
            'Revisión quincenal de resultados.',
          ],
          condiciones: 'Para inversiones superiores, la cuota se ajusta en la propuesta.',
        },
      ],
      nota: 'Sin permanencia. Las cuentas publicitarias, los datos y las creatividades son siempre tuyos.',
    },
    {
      tipo: 'extras',
      titulo: '¿Prefieres empezar por <em>una auditoría</em>?',
      items: [
        {
          nombre: 'Auditoría de campañas', precio: 'desde 290 € · pago único',
          paraQuien: 'Empresas que ya invierten en publicidad y quieren saber qué funciona, qué sobra y dónde se pierde presupuesto.',
          incluye: ['Revisión de estructura, segmentación y anuncios.', 'Análisis de conversiones y de su medición.', 'Detección de gasto ineficiente.', 'Comparativa de coste por contacto o venta entre campañas.', 'Plan de acción priorizado.', 'Reunión de presentación de resultados.'],
          nota: 'Si después contratas un plan de gestión, descontamos el importe de la auditoría.',
        },
      ],
    },
    {
      tipo: 'proceso',
      titulo: 'Cómo trabajamos: <em>de la primera campaña a la mejora continua</em>',
      pasos: [
        { t: 'Entendemos tu negocio', d: 'Qué vendes, a quién, cuánto vale un cliente para ti y qué inversión tiene sentido. Sin estos números, cualquier campaña es una apuesta.' },
        { t: 'Preparamos la medición', d: 'Configuramos conversiones y eventos para medir contactos y ventas reales antes de invertir el primer euro.' },
        { t: 'Lanzamos y probamos', d: 'Creamos las campañas, probamos anuncios y audiencias, y movemos el presupuesto hacia lo que mejor funciona.' },
        { t: 'Medimos y ajustamos', d: 'Cada mes revisamos contigo el coste por contacto o venta y decidimos juntos los siguientes pasos.' },
      ],
      cta: 'Solicita tu diagnóstico gratuito',
    },
    {
      tipo: 'beneficios',
      titulo: 'Lo que ganas con <em>una publicidad que se mide</em>',
      items: [
        { t: 'Resultados desde las primeras semanas', d: 'La publicidad de pago genera visitas y contactos desde el lanzamiento, mientras el SEO construye el canal a largo plazo.' },
        { t: 'Inversión bajo control', d: 'Sabes cuánto cuesta cada contacto y cada venta, y decides con datos dónde poner o quitar presupuesto.' },
        { t: 'Más rendimiento de cada contacto', d: 'Las campañas se conectan con tu CRM y tus flujos de seguimiento para que cada lead tenga un siguiente paso.' },
      ],
    },
    {
      tipo: 'garantias',
      titulo: 'Publicidad transparente, <em>sin letra pequeña</em>',
      puntos: [
        { t: 'Cuentas a tu nombre', d: 'las cuentas de Google, Meta y LinkedIn son tuyas desde el primer día.' },
        { t: 'Inversión separada', d: 'pagas los anuncios directamente a cada plataforma; nuestros honorarios van aparte.' },
        { t: 'Informes que se entienden', d: 'qué ha pasado, cuánto ha costado cada resultado y qué haremos después.' },
        { t: 'Sin permanencia', d: 'si no te aporta valor, puedes dejarlo con un preaviso razonable.' },
      ],
    },
    {
      tipo: 'cta',
      titulo: 'Pide una <em>revisión de tus campañas</em>',
      texto: 'Cuéntanos qué vendes, en qué canales inviertes y qué resultados estás obteniendo. Te diremos qué mejorar y por dónde empezar, sin compromiso.',
      boton: 'Solicitar mi diagnóstico',
    },
  ],
  faq: {
    titulo: 'Preguntas frecuentes sobre publicidad digital',
    preguntas: [
      { p: '¿Cuánto tengo que invertir en anuncios?', r: 'Depende del sector, la competencia y el objetivo. Como referencia, recomendamos empezar con al menos 500 € al mes en una plataforma para tener datos suficientes y poder optimizar. Te proponemos una cifra tras el diagnóstico.' },
      { p: '¿La inversión en anuncios está incluida en el precio?', r: 'No. Nuestros planes cubren la gestión. La inversión publicitaria la pagas directamente a Google, Meta o LinkedIn, en tus cuentas y con tu medio de pago.' },
      { p: '¿Qué plataforma me conviene más?', r: 'Google Ads funciona bien cuando la gente ya busca lo que vendes. Meta Ads es útil para generar demanda y para ecommerce. LinkedIn Ads es el canal para llegar a perfiles profesionales concretos en B2B. Muchas veces la mejor opción es combinarlas.' },
      { p: '¿Cuándo veré resultados?', r: 'Las campañas generan visitas desde el lanzamiento. Las primeras semanas sirven para aprender qué anuncios y audiencias funcionan; a partir del segundo o tercer mes los resultados suelen ser más estables.' },
      { p: '¿Hay permanencia?', r: 'No. Trabajamos mes a mes. Las cuentas, los datos y las creatividades son tuyos, así que puedes seguir con ellos aunque dejes de trabajar con nosotros.' },
      { p: '¿Hacéis también las creatividades?', r: 'Redactamos los anuncios y proponemos las piezas visuales. Si necesitas producción de vídeo o diseño más elaborado, lo presupuestamos aparte o coordinamos con tu equipo de diseño.' },
    ],
  },
};
