/**
 * Configuración central del sitio: identidad, contacto y navegación.
 * Ningún componente debe hardcodear teléfonos, correos ni textos institucionales:
 * todo se consume desde aquí (CLAUDE.md §1).
 */

export interface Phone {
  /** Formato de presentación. */
  readonly display: string;
  /** Formato E.164 para enlaces `tel:` (México, +52). */
  readonly e164: string;
}

export interface Email {
  readonly address: string;
  readonly label: string;
}

export interface NavItem {
  readonly label: string;
  /** Ancla de sección en `/` o ruta absoluta. */
  readonly href: string;
}

export interface WhatsAppConfig {
  /** Muestra el enlace discreto a WhatsApp. Por defecto `false` (CLAUDE.md §2). */
  readonly enabled: boolean;
  /** Número en formato internacional sin `+` ni espacios, para `https://wa.me/<number>`. */
  readonly number: string;
  /** Mensaje prellenado (se codifica con `encodeURIComponent` al construir el enlace). */
  readonly message: string;
}

/**
 * Datos legales del responsable para el Aviso de Privacidad (LFPDPPP).
 * Un valor `null` se muestra en la página como pendiente de confirmar.
 */
export interface LegalConfig {
  /** Domicilio completo del responsable. */
  readonly address: string | null;
  /** Correo del departamento o persona que atiende solicitudes ARCO. */
  readonly privacyEmail: string | null;
  /** Persona o área responsable de datos personales. */
  readonly privacyOfficer: string | null;
  /** Fecha de última actualización del aviso (ISO 8601, AAAA-MM-DD). */
  readonly privacyUpdatedAt: string;
}

export interface SiteConfig {
  readonly legalName: string;
  readonly brandName: string;
  /** Eslogan sin comillas: valor semántico (JSON-LD `slogan`). */
  readonly tagline: string;
  /** Eslogan entre comillas dobles: usar en todo texto visible (Hero, Footer, <title>, OG). */
  readonly taglineQuoted: string;
  readonly descriptor: string;
  readonly description: string;
  readonly locale: string;
  readonly lang: string;
  readonly phones: readonly Phone[];
  readonly emails: readonly Email[];
  readonly whatsapp: WhatsAppConfig;
  readonly legal: LegalConfig;
  readonly areaServed: string;
  readonly nav: readonly NavItem[];
  readonly primaryCta: NavItem;
  readonly secondaryCta: NavItem;
  readonly brand: {
    readonly logoColor: string;
    readonly logoLight: string;
    /** Derivados WebP optimizados de los logos (720 px de ancho). */
    readonly logoColorWebp: string;
    readonly logoLightWebp: string;
    /** Sello sin wordmark (laureles + círculo) para tamaños pequeños: header y drawer. */
    readonly emblemColor: string;
    readonly emblemLight: string;
    readonly favicon: string;
    readonly ogImage: string;
    readonly ogImageAlt: string;
    /** Color de la barra del navegador móvil. Debe coincidir con `--color-ivory` (global.css). */
    readonly themeColor: string;
  };
}

/**
 * Envuelve un texto en comillas dobles una sola vez: retira primero las comillas
 * (rectas o tipográficas) que ya trajera en los extremos para evitar `""…""`.
 */
const quote = (text: string): string => `"${text.trim().replace(/^["“”]+|["“”]+$/g, '')}"`;

const TAGLINE = 'El AS bajo la manga de tu negocio';

export const siteConfig = {
  legalName: 'AS de Contadores S.C.',
  brandName: 'AS de Contadores',
  tagline: TAGLINE,
  taglineQuoted: quote(TAGLINE),
  descriptor: 'Contabilidad · Consultoría · Finanzas',
  description:
    'Despacho contable con soluciones fiscales, contables y de nómina para emprendedores, PyMEs y empresas consolidadas. Tecnología de vanguardia y asesoría personalizada. Solicita tu diagnóstico sin costo.',
  locale: 'es_MX',
  lang: 'es-MX',

  phones: [
    { display: '(55) 2701-1404', e164: '+525527011404' },
    { display: '(56) 1549-2707', e164: '+525615492707' },
  ],

  // TODO: reemplazar con dominio real antes de producción.
  // Los correos @as.com del borrador son placeholders hasta adquirir el dominio del cliente.
  emails: [
    { address: 'asegundo@as.com', label: 'Contacto' },
    { address: 'jalonso@as.com', label: 'Contacto' },
  ],

  // TODO: confirmar con el cliente si se activa y con qué número (55 o 56).
  whatsapp: {
    enabled: false,
    number: '525527011404',
    message: 'Hola, me gustaría solicitar un diagnóstico contable sin costo.',
  },

  // TODO: datos legales pendientes del cliente para el Aviso de Privacidad.
  // Completar antes de producción; mientras sean `null`, la página los marca como pendientes.
  legal: {
    address: null, // TODO: domicilio fiscal completo del responsable.
    privacyEmail: null, // TODO: correo para solicitudes ARCO (dominio real, no placeholder).
    privacyOfficer: null, // TODO: nombre o área responsable de datos personales.
    privacyUpdatedAt: '2026-12-09', // TODO: actualizar al publicar la versión definitiva.
  },

  // TODO: confirmar ciudad/zona de operación con el cliente.
  areaServed: 'México',

  nav: [
    { label: 'Nosotros', href: '/#nosotros' },
    { label: 'Servicios', href: '/#servicios' },
    { label: 'Esquemas', href: '/#esquemas' },
    { label: 'Proceso', href: '/#proceso' },
  ],

  primaryCta: { label: 'Diagnóstico sin costo', href: '/#diagnostico' },
  secondaryCta: { label: 'Explorar esquemas', href: '/#esquemas' },

  brand: {
    logoColor: '/brand/logo-color.png',
    logoLight: '/brand/logo-light.png',
    logoColorWebp: '/brand/logo-color.webp',
    logoLightWebp: '/brand/logo-light.webp',
    emblemColor: '/brand/emblem-color.webp',
    emblemLight: '/brand/emblem-light.webp',
    favicon: '/favicon.png',
    ogImage: '/brand/og-image.png',
    ogImageAlt: 'Emblema de AS de Contadores S.C. — Contabilidad, Consultoría, Finanzas',
    themeColor: '#f7f5f0',
  },
} as const satisfies SiteConfig;

/** Contenido institucional (documento oficial del despacho). */
export const identity = {
  objective: {
    title: 'Soluciones contables para hacer crecer tu negocio',
    body: 'Proporcionar soluciones contables, fiscales y financieras con enfoque estratégico e innovador, utilizando herramientas tecnológicas de vanguardia para optimizar la gestión de negocios y potenciar el crecimiento sostenible de nuestros clientes.',
  },
  mission: {
    title: 'Misión',
    body: 'Transformar la experiencia contable a través de un servicio ágil, personalizado y respaldado por tecnología de última generación. Buscamos ser aliados estratégicos de emprendedores, PyMEs y empresas consolidadas, ofreciendo asesoría integral que genere valor, confianza y resultados medibles.',
  },
  vision: {
    title: 'Visión',
    body: 'Ser reconocidos como el despacho contable más innovador y confiable, líder en digitalización contable y asesoría estratégica, promoviendo el crecimiento inteligente de nuestros clientes en un entorno empresarial cada vez más dinámico y tecnológico.',
  },
} as const;

/** Construye el enlace de WhatsApp, o `null` si la bandera está desactivada. */
export function whatsappHref(config: WhatsAppConfig = siteConfig.whatsapp): string | null {
  if (!config.enabled) return null;
  return `https://wa.me/${config.number}?text=${encodeURIComponent(config.message)}`;
}
