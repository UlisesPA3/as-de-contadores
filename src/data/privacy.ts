/**
 * Aviso de Privacidad Integral — estructura conforme a la LFPDPPP (México).
 * Los datos de identidad del responsable salen de `siteConfig.legal` (site.ts).
 *
 * TODO: someter el texto final a revisión legal del cliente antes de producción.
 * TODO: confirmar con el cliente si habrá finalidades secundarias (p. ej. envío de
 *       información comercial); si las hay, agregarlas con su mecanismo de negativa.
 */

export interface PrivacySection {
  readonly id: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly list?: readonly string[];
  /** Párrafos que se muestran después de la lista. */
  readonly closing?: readonly string[];
}

export const privacyContent = {
  title: 'Aviso de privacidad',
  intro:
    'Este aviso explica qué datos personales recabamos a través de este sitio, para qué los usamos y cómo puedes ejercer tus derechos sobre ellos, en cumplimiento de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
  updatedLabel: 'Última actualización',
  pendingLabel: 'Pendiente de confirmar',
  tocLabel: 'Contenido del aviso',
  responsible: {
    id: 'responsable',
    title: 'Identidad y domicilio del responsable',
    lead: 'es responsable del tratamiento de tus datos personales.',
    addressLabel: 'Domicilio',
    officerLabel: 'Responsable de datos personales',
    emailLabel: 'Correo para asuntos de privacidad',
  },
} as const;

export const privacySections = [
  {
    id: 'datos',
    title: 'Datos personales que recabamos',
    paragraphs: [
      'Cuando solicitas un diagnóstico o nos contactas a través del formulario de este sitio, recabamos los siguientes datos de identificación y contacto:',
    ],
    list: [
      'Nombre completo.',
      'Empresa o giro del negocio (opcional).',
      'Correo electrónico.',
      'Teléfono o WhatsApp.',
      'Etapa o esquema de interés y el mensaje que decidas compartirnos.',
    ],
    closing: [
      'Para proteger el formulario contra envíos automatizados, se procesan además datos técnicos de tu navegador, como la dirección IP. No recabamos datos personales sensibles ni datos financieros o patrimoniales a través de este sitio.',
    ],
  },
  {
    id: 'finalidades',
    title: 'Finalidades del tratamiento',
    paragraphs: ['Utilizamos tus datos personales exclusivamente para:'],
    list: [
      'Atender tu solicitud de diagnóstico sin costo o de información.',
      'Contactarte para conocer la situación de tu negocio.',
      'Elaborar y darte seguimiento a una propuesta de servicios personalizada.',
    ],
    closing: [
      'Estas finalidades son necesarias para responder a tu solicitud. No utilizamos tus datos para finalidades distintas sin informarte antes y obtener tu consentimiento.',
    ],
  },
  {
    id: 'transferencias',
    title: 'Transferencias y encargados',
    paragraphs: [
      'No vendemos ni transferimos tus datos personales a terceros, salvo en los casos previstos en la ley o cuando una autoridad competente lo requiera.',
      'Para operar este sitio nos apoyamos en proveedores que tratan datos únicamente por cuenta nuestra y bajo nuestras instrucciones: alojamiento del sitio, entrega de correo electrónico y verificación anti-spam del formulario. Estos proveedores están obligados a proteger tu información y no pueden usarla para fines propios.',
    ],
  },
  {
    id: 'arco',
    title: 'Derechos ARCO',
    paragraphs: [
      'Tienes derecho a conocer qué datos tuyos tenemos y cómo los usamos (Acceso), a pedir su corrección si son inexactos o están incompletos (Rectificación), a solicitar que los eliminemos de nuestros registros (Cancelación) y a oponerte a su uso para fines específicos (Oposición).',
      'Para ejercerlos, envía tu solicitud al correo de privacidad indicado en este aviso, con la siguiente información:',
    ],
    list: [
      'Tu nombre y un medio para comunicarte la respuesta.',
      'Copia de una identificación oficial o, en su caso, de la representación legal.',
      'Descripción clara de los datos y del derecho que deseas ejercer.',
      'Cualquier documento que facilite la localización de tus datos.',
    ],
    closing: [
      'Te comunicaremos nuestra respuesta dentro de los plazos que establece la ley y, si resulta procedente, la haremos efectiva en el plazo legal correspondiente.',
    ],
  },
  {
    id: 'revocacion',
    title: 'Revocación del consentimiento y limitación del uso',
    paragraphs: [
      'Puedes revocar en cualquier momento el consentimiento que nos otorgaste o pedirnos que limitemos el uso o divulgación de tus datos, mediante una solicitud al mismo correo de privacidad. En algunos casos no podremos atenderla de inmediato si existe una obligación legal que nos exija conservar la información.',
    ],
  },
  {
    id: 'cookies',
    title: 'Cookies y tecnologías de rastreo',
    paragraphs: [
      'Este sitio no utiliza cookies de publicidad ni de analítica. El servicio de verificación anti-spam del formulario puede emplear tecnologías técnicas estrictamente necesarias para distinguir envíos legítimos de automatizados.',
    ],
  },
  {
    id: 'cambios',
    title: 'Cambios a este aviso',
    paragraphs: [
      'Podemos actualizar este aviso para reflejar cambios legales o en nuestros procesos. La versión vigente estará siempre publicada en esta página, con su fecha de última actualización.',
    ],
  },
] as const satisfies readonly PrivacySection[];
