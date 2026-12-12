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
} as const;

/**
 * Copy del asistente de diagnóstico (isla `DiagnosisForm.tsx`) y mensajes de validación
 * compartidos con el endpoint `/api/contact` (`src/lib/contact-schema.ts`).
 * REGLA INVIOLABLE: cero precios, montos o símbolos de moneda.
 */
export const diagnosisFormContent = {
  fields: {
    name: { label: 'Nombre completo', placeholder: 'Nombre y apellidos' },
    company: { label: 'Empresa o giro', placeholder: 'Razón social o actividad' },
    email: { label: 'Correo electrónico', placeholder: 'nombre@empresa.com' },
    phone: { label: 'Teléfono / WhatsApp', placeholder: '10 dígitos' },
    interest: { label: 'Etapa o servicio de interés', placeholder: 'Selecciona una opción' },
    message: {
      label: 'Mensaje breve',
      placeholder: 'Cuéntanos brevemente la situación de tu negocio.',
    },
  },
  optionalLabel: '(opcional)',
  /** Contador del mensaje: "<n> de <máx.> caracteres". */
  counterSeparator: 'de',
  counterSuffix: 'caracteres',
  privacyPrefix: 'He leído y acepto el',
  privacyLinkLabel: 'Aviso de Privacidad',
  privacyHref: '/aviso-de-privacidad',
  /** Etiqueta discreta cuando el esquema llega desde una tarjeta de #esquemas. */
  selectedFromCardLabel: 'Esquema seleccionado',
  honeypotLabel: 'Deja este campo vacío',
  submitLabel: 'Solicitar diagnóstico',
  submittingLabel: 'Enviando solicitud…',
  hydratingNote: 'Preparando el formulario…',
  turnstileLabel: 'Verificación de seguridad',
  turnstileLoading: 'Cargando verificación de seguridad…',
  turnstileDevNotice:
    'Modo desarrollo: define PUBLIC_TURNSTILE_SITE_KEY en .env (llave de prueba oficial de Cloudflare) para activar la verificación.',
  turnstileUnavailable:
    'La verificación de seguridad no está disponible en este momento. Puedes llamarnos directamente.',
  status: {
    invalid: 'Revisa los campos marcados para continuar.',
    turnstileMissing: 'Completa la verificación de seguridad para enviar tu solicitud.',
    turnstileRejected:
      'No pudimos validar la verificación de seguridad. Complétala de nuevo e intenta otra vez.',
    unavailable:
      'No pudimos enviar tu solicitud en este momento. Intenta de nuevo en unos minutos o llámanos.',
    network: 'No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo.',
  },
  success: {
    eyebrow: 'Solicitud recibida',
    heading: 'Gracias, la conversación ya comenzó.',
    body: 'Un integrante del despacho revisará tu información y te contactará en horario hábil.',
    summaryHeading: 'Resumen de tu solicitud',
    summaryName: 'Nombre',
    summaryEmail: 'Correo',
    summaryPhone: 'Teléfono',
    summaryInterest: 'Interés',
    resetLabel: 'Enviar otra consulta',
  },
  /** Mensajes de validación (cliente y servidor usan los mismos). */
  errors: {
    nameRequired: 'Escribe tu nombre completo.',
    nameTooLong: 'El nombre no debe exceder 120 caracteres.',
    companyTooLong: 'La empresa o giro no debe exceder 120 caracteres.',
    emailRequired: 'Escribe tu correo electrónico.',
    emailInvalid: 'Escribe un correo válido, por ejemplo nombre@empresa.com.',
    emailTooLong: 'El correo no debe exceder 160 caracteres.',
    phoneRequired: 'Escribe un teléfono de contacto.',
    phoneInvalid: 'Escribe un teléfono válido (entre 8 y 15 dígitos).',
    phoneTooLong: 'El teléfono no debe exceder 25 caracteres.',
    interestRequired: 'Selecciona la etapa o servicio de tu interés.',
    messageTooLong: 'El mensaje no debe exceder 1000 caracteres.',
    privacyRequired: 'Debes aceptar el Aviso de Privacidad para continuar.',
    turnstileRequired: 'Completa la verificación de seguridad.',
    invalidField: 'Dato no válido.',
    unexpectedFields: 'La solicitud contiene campos no permitidos.',
  },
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
