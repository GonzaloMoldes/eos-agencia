// El equipo. Lo marcado como COMPLETAR falta por confirmar.
// Foto: dejarla en public/equipo/<archivo> (cuadrada, 800x800, .jpg o .webp)
// y poner el nombre del archivo; mientras esté vacío se muestran las iniciales.
export interface Certificacion {
  nombre: string;
  emisor: string;
  fecha: string;      // año de expedición (o «2026»)
  vence?: string;     // año de vencimiento, si lo tiene
  id?: string;        // ID de la credencial
}

export interface Persona {
  nombre: string;
  perfil: string;     // cómo se presenta mientras EQUIPO_ANONIMO esté activo
  iniciales: string;
  cargo: string;
  sede: string;
  especialidades: string[];
  bio: string;
  linkedin: string;
  email: string;
  foto: string;
  certificaciones: Certificacion[];
}

// TEMPORAL: mientras sea true, la web no muestra nombres, iniciales, LinkedIn ni
// correos personales de los fundadores (ni en Sobre nosotros, ni en el inicio, ni en
// los datos estructurados, ni en llms.txt), ni sus ciudades. Se mantienen especialidades y
// certificaciones. Para volver a mostrarlos: poner false.
export const EQUIPO_ANONIMO = true;

export const EQUIPO: Persona[] = [
  {
    nombre: 'Gonzalo Moldes',
    perfil: 'Proyectos y automatización',
    iniciales: 'GM',
    cargo: 'Cofundador · Desarrollo de proyectos',
    sede: '',
    // Sacadas de sus certificaciones. COMPLETAR si quiere otras.
    especialidades: ['Inbound marketing', 'Email marketing', 'Automatización con IA', 'Gestión de proyectos'],
    bio: '', // COMPLETAR: dos o tres líneas de trayectoria (vacío = no se muestra)
    linkedin: 'https://www.linkedin.com/in/gonzalomoldes/',
    email: 'gonzalomoldes@eosstudio.es',
    foto: '',
    certificaciones: [
      { nombre: 'Inbound Marketing', emisor: 'HubSpot Academy', fecha: '2026', vence: '2028', id: '939ec047b6c241489e2feba49a7c3ca3' },
      { nombre: 'Klaviyo Product Certificate', emisor: 'Klaviyo', fecha: '2026', vence: '2028', id: '175530806' },
      { nombre: 'Deliverability Certificate', emisor: 'Klaviyo', fecha: '2026', vence: '2028', id: '175479175' },
      { nombre: 'Project Management: Initiation, Planning, Execution, Agile y Capstone', emisor: 'Google', fecha: '2026' },
      { nombre: 'Prompt Engineering for ChatGPT', emisor: 'Vanderbilt University', fecha: '2026', id: 'QJZEI4ZSLFW6' },
      { nombre: 'ChatGPT + Zapier: Automate Email Replies with AI', emisor: 'Vanderbilt University', fecha: '2026', id: '0D5WW2MBH18Q' },
      { nombre: 'ChatGPT + Zapier: Easy Inbox Intelligence', emisor: 'Vanderbilt University', fecha: '2026', id: 'KFAEPW5Q938D' },
      { nombre: 'Social Media Marketing', emisor: 'Instituto Europeo de Posgrado (IEP)', fecha: '2026' },
      { nombre: 'Microsoft Certified: Power BI Data', emisor: 'Fundae', fecha: '2023', id: '717/01' },
    ],
  },
  {
    nombre: 'AnaMaria Vaduva',
    perfil: 'SEO y captación',
    iniciales: 'AV',
    cargo: 'Cofundadora · Adquisición y generación de leads',
    sede: '',
    especialidades: ['SEO', 'SEO para ecommerce', 'GEO', 'Paid Media', 'Lead Generation'],
    bio: '', // COMPLETAR: dos o tres líneas de trayectoria (vacío = no se muestra)
    linkedin: 'https://www.linkedin.com/in/anamariavaduva/',
    email: 'anamaria@eosstudio.es',
    foto: '',
    certificaciones: [
      { nombre: 'SEO Manager Certification', emisor: 'Blue Array', fecha: '2020', id: 'gtbwnvmlol' },
      { nombre: 'eCommerce SEO Certification', emisor: 'Blue Array', fecha: '2021', id: 'yx6q8dct5e' },
      { nombre: 'Google Analytics', emisor: 'Google', fecha: '2022', id: '104494618' },
    ],
  },
];

// Perfiles por especialidad: es lo que se muestra mientras EQUIPO_ANONIMO esté
// activo (una tarjeta por especialidad, con sus certificaciones en lista).
// Las certificaciones salen de EQUIPO por nombre, para no duplicar datos.
export interface Perfil {
  titulo: string;
  descripcion: string;
  especialidades: string[];
  certificaciones: Certificacion[];
}

const cert = (...nombres: string[]): Certificacion[] =>
  nombres.map((n) => {
    const c = EQUIPO.flatMap((p) => p.certificaciones).find((x) => x.nombre === n);
    if (!c) throw new Error(`Certificación no encontrada en EQUIPO: ${n}`);
    return c;
  });

export const PERFILES: Perfil[] = [
  {
    titulo: 'SEO y GEO',
    descripcion: 'Posicionamiento en Google y en las respuestas de la IA, también para tiendas online.',
    especialidades: ['SEO', 'SEO para ecommerce', 'GEO'],
    certificaciones: cert('SEO Manager Certification', 'eCommerce SEO Certification'),
  },
  {
    titulo: 'Publicidad y captación',
    descripcion: 'Campañas de pago y generación de contactos medidas desde el primer euro.',
    especialidades: ['Paid Media', 'Lead Generation', 'Analítica'],
    certificaciones: cert('Google Analytics', 'Social Media Marketing'),
  },
  {
    titulo: 'Email e inbound marketing',
    descripcion: 'Comunicaciones que acompañan a cada contacto hasta que se convierte en cliente.',
    especialidades: ['Inbound marketing', 'Email marketing', 'Entregabilidad'],
    certificaciones: cert('Inbound Marketing', 'Klaviyo Product Certificate', 'Deliverability Certificate'),
  },
  {
    titulo: 'Automatización e IA',
    descripcion: 'Flujos, integraciones y asistentes con IA que quitan trabajo manual al equipo.',
    especialidades: ['Automatización con IA', 'Integraciones', 'Herramientas a medida'],
    certificaciones: cert('Prompt Engineering for ChatGPT', 'ChatGPT + Zapier: Automate Email Replies with AI', 'ChatGPT + Zapier: Easy Inbox Intelligence'),
  },
  {
    titulo: 'Proyectos y datos',
    descripcion: 'Planificación, coordinación y cuadros de mando para que cada proyecto llegue a término.',
    especialidades: ['Gestión de proyectos', 'Reporting', 'Power BI'],
    certificaciones: cert('Project Management: Initiation, Planning, Execution, Agile y Capstone', 'Microsoft Certified: Power BI Data'),
  },
];

// Resumen de certificaciones por emisor, para la franja de la home y de
// Sobre nosotros. El detalle completo sale de EQUIPO. Para mostrar el sello
// oficial: dejar la imagen en public/certificaciones/ y poner el archivo en `logo`.
export const CERTIFICACIONES = [
  { nombre: 'HubSpot Academy', detalle: 'Inbound Marketing', logo: '' },
  { nombre: 'Blue Array', detalle: 'SEO Manager y SEO para ecommerce', logo: '' },
  { nombre: 'Google', detalle: 'Analytics y gestión de proyectos', logo: '' },
  { nombre: 'Klaviyo', detalle: 'Producto y entregabilidad', logo: '' },
  { nombre: 'Vanderbilt University', detalle: 'IA aplicada: ChatGPT y Zapier', logo: '' },
  { nombre: 'IEP', detalle: 'Social Media Marketing', logo: '' },
  { nombre: 'Microsoft Power BI', detalle: 'Análisis de datos', logo: '' },
];
