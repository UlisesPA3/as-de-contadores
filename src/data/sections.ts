/**
 * Copy editorial de cada sección de la portada y de las páginas secundarias.
 * Fuente única: los componentes solo maquetan, no redactan (CLAUDE.md §1).
 * REGLA INVIOLABLE: cero precios, montos, tarifas o descuentos numéricos.
 */

export const heroContent = {
  heading: 'Soluciones contables estratégicas para el crecimiento de tu negocio.',
  lead: 'Integramos tecnología de vanguardia y asesoría fiscal personalizada para emprendedores, PyMEs y empresas consolidadas.',
  primaryCtaLabel: 'Solicitar diagnóstico sin costo',
  /** Atributos sobrios del despacho: sin cifras ni estadísticas. */
  attributes: [
    {
      title: 'Enfoque tecnológico',
      body: 'Procesos digitales y herramientas actuales en cada cierre.',
    },
    {
      title: 'Atención personalizada',
      body: 'Un equipo que conoce tu negocio y responde por él.',
    },
    {
      title: 'Cobertura integral',
      body: 'Fiscal, contable y nómina bajo un mismo despacho.',
    },
  ],
} as const;

export const aboutContent = {
  heading: 'Contabilidad con criterio de socio, no de trámite.',
  objectiveLabel: 'Objetivo',
} as const;

export const pillarsContent = {
  heading: 'Tres pilares, un solo responsable.',
  lead: 'Cada área se atiende con el mismo rigor y se coordina con las demás, para que tu información fiscal, contable y de nómina cuente la misma historia.',
} as const;

export const tiersContent = {
  heading: 'Un esquema para cada etapa de tu negocio.',
  lead: 'Elige por el momento que vive tu empresa. El alcance crece contigo y cada nivel conserva todo lo del anterior.',
  recommendedLabel: 'Recomendado',
  capacityHeading: 'Capacidad operativa',
  includesHeading: 'Qué incluye',
  /** Prefijo de herencia: "Todo lo de <esquema>, más:". */
  inheritsPrefix: 'Todo lo de',
  inheritsSuffix: ', más:',
  ctaLabel: 'Cotizar este esquema',
  /** Texto para lectores de pantalla en capacidades que el esquema no incluye. */
  notIncludedLabel: 'No incluido',
} as const;

export const addonsContent = {
  heading: 'Servicios adicionales a la carta.',
} as const;

export const processContent = {
  heading: 'Cómo empezar.',
  lead: 'Tres pasos para dejar tu contabilidad en orden, sin trámites innecesarios.',
  /** Prefijo para lectores de pantalla: "Paso 1: …". */
  stepLabel: 'Paso',
} as const;

export const contactContent = {
  heading: 'Agenda una primera conversación sin compromiso.',
  lead: 'Cuéntanos en qué etapa está tu negocio. Revisamos tu situación, te orientamos sobre el esquema adecuado y preparamos una propuesta a tu medida, sin costo.',
  phonesLabel: 'Llámanos',
  emailLabel: 'Escríbenos',
  whatsappLabel: 'Escríbenos por WhatsApp',
  formHeading: 'Diagnóstico sin costo',
  formIntro: 'Completa tus datos y te contactamos en horario hábil.',
  /** Estado provisional hasta montar la isla del formulario (Bloque 3). */
  formPendingNote: 'El formulario de diagnóstico se habilitará en este espacio.',
} as const;

export const footerContent = {
  navHeading: 'Navegación',
  contactHeading: 'Contacto',
  privacyLabel: 'Aviso de privacidad',
  privacyHref: '/aviso-de-privacidad',
  rightsLabel: 'Todos los derechos reservados.',
} as const;

export const headerContent = {
  homeLabel: 'Ir al inicio',
  openMenuLabel: 'Abrir menú',
  closeMenuLabel: 'Cerrar menú',
  navLabel: 'Principal',
  mobileNavLabel: 'Menú',
} as const;

export const notFoundContent = {
  title: 'Página no encontrada',
  code: '404',
  heading: 'Esta página no está en nuestros libros.',
  body: 'Es posible que el enlace haya cambiado o ya no exista. Desde el inicio encontrarás nuestros servicios y la forma de contactarnos.',
  ctaLabel: 'Volver al inicio',
} as const;
