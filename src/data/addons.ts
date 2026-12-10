/**
 * Servicios adicionales a la carta y proceso "Cómo empezar" (documento oficial).
 * REGLA INVIOLABLE: cero precios, montos, tarifas o ejemplos de cobro.
 */

export interface Addon {
  readonly id: string;
  readonly name: string;
  /** Alcance exacto del servicio. */
  readonly scope: string;
  /** Aclaración discreta (opcional). */
  readonly note?: string;
}

export const addons = [
  {
    id: 'nomina-adicional',
    name: 'Nómina adicional',
    scope:
      'Esquema escalable por bloques de hasta 10 empleados, sin cobro por persona individual.',
    note: 'En Dirección Financiera, los primeros 10 empleados ya están incluidos.',
  },
  {
    id: 'declaracion-complementaria',
    name: 'Declaración complementaria',
    scope: 'Revisión del periodo, corrección, presentación ante el SAT y entrega del acuse.',
  },
  {
    id: 'revision-correccion-cfdi',
    name: 'Revisión y corrección de CFDI',
    scope: 'Revisión, corrección, cancelación y sustitución del CFDI, con reporte de lo corregido.',
  },
  {
    id: 'asesoria-fiscal',
    name: 'Asesoría fiscal personalizada',
    scope: 'Sesión de 1 hora por videollamada o presencial, con minuta escrita de los acuerdos.',
  },
  {
    id: 'regularizacion-fiscal',
    name: 'Regularización fiscal',
    scope:
      'Puesta al día de hasta 5 años atrás: hasta 65 declaraciones (60 mensuales + 5 anuales).',
    note: 'Impuestos, actualizaciones, recargos y multas se cubren directamente al SAT.',
  },
] as const satisfies readonly Addon[];

export const addonsIntro = 'Contrátalos solo cuando los necesites, sin cambiar de esquema.';

export const addonsFootnote =
  'Ningún servicio adicional se realiza sin que sepas antes qué incluye y cómo se cotiza. Todo queda confirmado por escrito antes de iniciar.';

export interface ProcessStep {
  readonly number: number;
  readonly title: string;
  readonly body: string;
}

export const processSteps = [
  {
    number: 1,
    title: 'Contáctanos',
    body: 'Escríbenos o llámanos y cuéntanos en qué etapa está tu negocio.',
  },
  {
    number: 2,
    title: 'Elige tu esquema',
    body: 'Te ayudamos a definir exactamente lo que necesitas, sin pagar de más.',
  },
  {
    number: 3,
    title: 'Nosotros nos encargamos',
    body: 'Dejamos tu contabilidad al día y te mantenemos informado cada mes.',
  },
] as const satisfies readonly ProcessStep[];
