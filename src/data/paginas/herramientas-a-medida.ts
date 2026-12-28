// Copy: borrador propio (pendiente de revisión del equipo).
// Keyword principal: herramientas a medida para empresas.
// Secundarias: automatización de procesos, integraciones entre aplicaciones,
// desarrollo de herramientas internas, automatizaciones con IA, Google Apps Script.
import type { PaginaServicio } from '../tipos';

export const pagina: PaginaServicio = {
  slug: 'herramientas-a-medida',
  title: 'Herramientas a medida y automatización | EOS Studio',
  description: 'Pequeños desarrollos a medida para tu empresa: integraciones, automatizaciones, informes y herramientas internas con IA. Alcance cerrado y entrega en semanas.',
  escena: 'herramientas-a-medida',
  precioDesde: 390,
  hero: {
    h1: 'Herramientas a medida para tu empresa, <em>sin proyectos de meses</em>',
    intro: [
      'Hay tareas que tu equipo repite cada día porque ninguna herramienta del mercado encaja del todo: copiar datos de un sitio a otro, preparar el mismo informe, hacer un presupuesto, avisar a un comercial.',
      'Creamos pequeñas herramientas pensadas para tu caso concreto, que se conectan con lo que ya usas y te devuelven horas de trabajo. Alcance cerrado por escrito, entrega en semanas y todo a tu nombre.',
    ],
    cta: 'Cuéntanos qué quieres resolver',
  },
  bloques: [
    {
      tipo: 'problema',
      titulo: '¿Tu equipo pierde horas en <em>tareas que podría hacer una máquina</em>?',
      puntos: [
        'Pasáis datos a mano entre la web, el correo, las hojas de cálculo y el CRM.',
        'Cada informe o presupuesto se prepara desde cero y siempre se cuela algún error.',
        'Las herramientas que habéis probado hacen demasiado, cuestan demasiado o no encajan con vuestra forma de trabajar.',
        'Sabéis exactamente qué necesitáis, pero no tenéis a nadie que lo construya sin convertirlo en un gran proyecto.',
      ],
    },
    {
      tipo: 'enfoque',
      titulo: 'Qué podemos <em>construir para ti</em>',
      intro: 'Desarrollos pequeños, concretos y útiles desde el primer día. Algunos ejemplos de lo que hacemos:',
      items: [
        { t: 'Integraciones entre herramientas', d: 'Formularios que crean el contacto en el CRM, pedidos que llegan a la hoja de cálculo, avisos que saltan cuando algo cambia.' },
        { t: 'Informes automáticos', d: 'Datos de Google Analytics, Search Console, el CRM o la tienda reunidos en un informe que llega solo cada semana.' },
        { t: 'Generadores de documentos', d: 'Presupuestos, propuestas, contratos o fichas que se rellenan con tus datos y salen con tu imagen en un clic.' },
        { t: 'Asistentes con IA', d: 'Clasificar correos, resumir conversaciones, preparar respuestas o extraer datos de documentos, con revisión humana donde haga falta.' },
        { t: 'Herramientas internas', d: 'Pequeñas aplicaciones para tu equipo: registros de trabajo, seguimientos, calculadoras o paneles a medida.' },
      ],
    },
    {
      tipo: 'caso',
      titulo: 'Reelevo: <em>una planta industrial sin papel</em>',
      intro: 'Nuestro desarrollo más completo. Reelevo es una plataforma web para pymes industriales: el operario escanea un QR pegado en la máquina, sigue el proceso correcto paso a paso en su propio móvil y cada acción queda registrada. Quién, qué, cuándo, en qué máquina y con qué resultado.',
      imagen: { src: '/casos/reelevo-matriz-polivalencia.jpg', alt: 'Pantalla de Reelevo con la matriz de polivalencia: cobertura de competencias, expertos, operarios autónomos, en formación y huecos detectados.', ancho: 1859, alto: 478 },
      pie: 'Matriz de polivalencia de Reelevo: el nivel de cada operario en cada proceso, calculado a partir de lo que de verdad ejecuta.',
      retos: [
        { t: 'Los procedimientos viven en un papel plastificado o en la cabeza de alguien.', d: 'Procesos digitales con versiones, con texto, fotos y vídeo, accesibles desde el QR de cada máquina y siempre al día.' },
        { t: 'Nadie sabe qué se hizo en el turno de noche.', d: 'Cada ejecución queda registrada: operario, máquina, duración, unidades, paradas, rechazos y firma.' },
        { t: 'Cuando se va un operario veterano, se lleva lo que sabe.', d: 'Matriz de polivalencia, certificaciones con caducidad y avisos cuando un turno se queda sin nadie que sepa hacer un proceso.' },
        { t: 'Los operarios no tienen ordenador ni correo, ni quieren otra aplicación.', d: 'Entran con el QR y un código personal: sin cuentas, sin contraseñas y sin instalar nada.' },
        { t: 'Un cliente reclama un lote y hay que reconstruir a mano qué pasó.', d: 'Trazabilidad por pieza y lote, con informe en PDF en un minuto.' },
        { t: 'La dirección decide sin datos fiables.', d: 'OEE, productividad e informes automáticos por correo, calculados con lo que se ejecuta en planta, no con estimaciones.' },
      ],
      datos: [
        { t: '4 portales', d: 'Empresa, supervisor, operario y acceso por QR en la máquina.' },
        { t: '3 idiomas', d: 'Español, inglés y portugués, también en los procesos.' },
        { t: 'Conectada', d: 'Con SAP, Holded, Factorial, Power BI, Teams y WhatsApp, y con API propia.' },
      ],
      enlace: { texto: 'Conocer Reelevo', href: 'https://app.gmvsolutions.es/' },
    },
    {
      tipo: 'paraQuien',
      titulo: 'Para empresas que quieren <em>trabajar con menos fricción</em>',
      intro: 'Encaja contigo si:',
      puntos: [
        'Tienes un proceso claro que se repite y quieres automatizarlo.',
        'Usas Google Workspace, Microsoft 365, un CRM o una tienda online y quieres que hablen entre sí.',
        'Prefieres una solución pequeña y bien hecha a una plataforma cara que usarás al 10 %.',
        'Quieres que la herramienta sea tuya, documentada y sin depender de nosotros para siempre.',
      ],
    },
    {
      tipo: 'planes',
      titulo: 'Tres tamaños de proyecto, <em>precio cerrado</em>',
      intro: 'Cada desarrollo se presupuesta por escrito antes de empezar, según su alcance. Estos son los precios de partida.',
      planes: [
        {
          nombre: 'Automatización', precio: 'desde 390 €', periodo: 'por proyecto',
          paraQuien: 'Para una tarea concreta que se repite y se puede automatizar.',
          objetivo: 'quitar a tu equipo una tarea manual en pocos días.',
          incluye: [
            'Análisis de la tarea y del flujo actual.',
            'Una automatización entre herramientas que ya usas.',
            'Pruebas con datos reales.',
            'Guía breve de uso.',
            '30 días de soporte tras la entrega.',
          ],
          condiciones: 'Entrega habitual: 1 o 2 semanas.',
        },
        {
          nombre: 'Herramienta a medida', precio: 'desde 890 €', periodo: 'por proyecto', destacado: true, cinta: 'Lo más habitual',
          paraQuien: 'Para un problema de tu negocio que necesita una pequeña herramienta propia.',
          objetivo: 'tener una herramienta que tu equipo use cada día.',
          incluye: [
            'Taller inicial para definir el alcance.',
            'Diseño sencillo y adaptado a tu imagen.',
            'Conexión con hasta dos herramientas existentes.',
            'Pruebas y ajustes con tu equipo.',
            'Documentación y formación.',
            '60 días de soporte tras la entrega.',
          ],
          condiciones: 'Entrega habitual: 2 a 4 semanas.',
        },
        {
          nombre: 'Proyecto integrado', precio: 'desde 1.900 €', periodo: 'por proyecto',
          paraQuien: 'Para procesos que cruzan varios departamentos o necesitan IA, varias integraciones o paneles de datos.',
          objetivo: 'conectar un proceso completo de principio a fin.',
          incluye: [
            'Análisis del proceso y propuesta de solución.',
            'Varias integraciones y automatizaciones coordinadas.',
            'Funciones con IA cuando aporten valor.',
            'Panel de seguimiento o informe automático.',
            'Documentación técnica y formación.',
            '90 días de soporte tras la entrega.',
          ],
          condiciones: 'Se define tras un diagnóstico previo.',
        },
      ],
      nota: 'Las licencias de terceros y los costes de uso (APIs, IA, servidores) van aparte y a tu nombre.',
    },
    {
      tipo: 'extras',
      titulo: '¿Y después de la entrega?',
      items: [
        {
          nombre: 'Mantenimiento y mejoras', precio: 'desde 49 €/mes',
          paraQuien: 'Empresas que quieren tener la herramienta siempre al día y una persona de referencia para pequeños cambios.',
          incluye: ['Revisión periódica del funcionamiento.', 'Corrección de errores.', 'Adaptación a cambios de las herramientas conectadas.', 'Bolsa de horas para pequeñas mejoras.'],
          nota: 'Opcional y sin permanencia. Si prefieres gestionarla tú, te dejamos todo documentado.',
        },
      ],
    },
    {
      tipo: 'proceso',
      titulo: 'Cómo trabajamos: <em>de la idea a la herramienta en semanas</em>',
      pasos: [
        { t: 'Entendemos el problema', d: 'Vemos cómo trabaja tu equipo hoy, qué herramientas usáis y dónde se pierde el tiempo.' },
        { t: 'Cerramos el alcance', d: 'Te proponemos una solución concreta, con entregables, plazo y precio por escrito. Sin sorpresas.' },
        { t: 'Construimos y probamos', d: 'Desarrollamos la herramienta, la probamos con datos reales y la ajustamos con tu equipo.' },
        { t: 'Entregamos y acompañamos', d: 'Formación, documentación y un periodo de soporte para que funcione desde el primer día.' },
      ],
      cta: 'Cuéntanos tu caso',
    },
    {
      tipo: 'beneficios',
      titulo: 'Lo que ganas con <em>una herramienta hecha para ti</em>',
      items: [
        { t: 'Horas devueltas a tu equipo', d: 'Las tareas repetitivas se hacen solas y tu equipo se centra en lo que aporta valor.' },
        { t: 'Menos errores', d: 'Los datos se mueven solos entre herramientas, sin copiar y pegar ni versiones distintas del mismo archivo.' },
        { t: 'Solo pagas lo que necesitas', d: 'Una solución del tamaño de tu problema, sin licencias caras ni funciones que nunca vas a usar.' },
      ],
    },
    {
      tipo: 'garantias',
      titulo: 'Desarrollos claros y <em>siempre tuyos</em>',
      puntos: [
        { t: 'Alcance por escrito', d: 'qué hará la herramienta, cuándo se entrega y cuánto cuesta, antes de empezar.' },
        { t: 'Todo a tu nombre', d: 'el código, las cuentas y los accesos quedan bajo tu control.' },
        { t: 'Documentado', d: 'cualquier persona técnica podrá entender y mantener lo que hemos hecho.' },
        { t: 'Honestidad', d: 'si existe una herramienta del mercado que te resuelve el problema mejor y más barato, te lo diremos.' },
      ],
    },
    {
      tipo: 'cta',
      titulo: 'Cuéntanos <em>qué quieres resolver</em>',
      texto: 'Explícanos la tarea o el proceso que te quita tiempo y qué herramientas usáis. Te diremos si tiene solución, cuánto costaría y en cuánto tiempo estaría lista.',
      boton: 'Contar mi caso',
    },
  ],
  faq: {
    titulo: 'Preguntas frecuentes sobre herramientas a medida',
    preguntas: [
      { p: '¿Qué tipo de herramientas hacéis?', r: 'Desarrollos pequeños y concretos: automatizaciones entre aplicaciones, informes automáticos, generadores de documentos, asistentes con IA y herramientas internas sencillas. No desarrollamos ERPs ni aplicaciones grandes.' },
      { p: '¿Con qué herramientas podéis conectar?', r: 'Con la mayoría de las que tienen API o integraciones: Google Workspace, Microsoft 365, CRMs como HubSpot o Pipedrive, tiendas como Shopify o WooCommerce, herramientas de email marketing y formularios web, entre otras.' },
      { p: '¿Cuánto tarda un desarrollo?', r: 'Una automatización sencilla suele estar en una o dos semanas. Una herramienta a medida, entre dos y cuatro semanas. Te damos el plazo por escrito antes de empezar.' },
      { p: '¿De quién es la herramienta cuando la entregáis?', r: 'Tuya. El código, las cuentas y los accesos quedan a tu nombre y documentados.' },
      { p: '¿Qué pasa si algo deja de funcionar?', r: 'Cada proyecto incluye un periodo de soporte tras la entrega. Después puedes contratar el mantenimiento mensual o pedirnos cambios puntuales cuando los necesites.' },
      { p: '¿Usáis inteligencia artificial?', r: 'Cuando aporta valor, sí: para clasificar, resumir, redactar o extraer datos. Siempre te explicamos qué hace, qué cuesta su uso y dónde conviene que una persona revise el resultado.' },
    ],
  },
};
