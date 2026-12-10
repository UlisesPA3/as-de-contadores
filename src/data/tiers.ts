/**
 * Esquemas por etapa de negocio (documento oficial, "Planes de contabilidad").
 * REGLA INVIOLABLE: cero precios, montos, tarifas o descuentos numéricos.
 * Solo se comunica el alcance operativo; la propuesta se personaliza tras el diagnóstico.
 */

export type TierId = 'emprendimiento' | 'crecimiento-controlado' | 'direccion-financiera';

export interface TierSpec {
  readonly label: string;
  readonly value: string;
}

export interface Tier {
  readonly id: TierId;
  readonly name: string;
  /** Para quién es (guía rápida del documento). */
  readonly audience: string;
  readonly recommended: boolean;
  /** Capacidades operativas comparables entre esquemas. */
  readonly specs: readonly TierSpec[];
  /** Esquema cuyo alcance se incluye completo ("Todo lo de …"). */
  readonly includesTierId: TierId | null;
  /** Servicios que este esquema agrega sobre el anterior. */
  readonly features: readonly string[];
  readonly note?: string;
}

export const tiers = [
  {
    id: 'emprendimiento',
    name: 'Emprendimiento',
    audience: 'Para negocios que inician y necesitan sus declaraciones al día.',
    recommended: false,
    specs: [
      { label: 'Cuentas bancarias', value: 'Hasta 2' },
      { label: 'CFDI emitidos al mes', value: 'Hasta 35' },
    ],
    includesTierId: null,
    features: [
      'Opinión de cumplimiento',
      'Declaraciones mensuales',
      'Declaración anual',
      'Pagos provisionales',
    ],
  },
  {
    id: 'crecimiento-controlado',
    name: 'Crecimiento Controlado',
    audience: 'Para empresas en crecimiento que requieren control contable completo.',
    recommended: true,
    specs: [
      { label: 'Cuentas bancarias', value: 'Hasta 3' },
      { label: 'CFDI emitidos al mes', value: 'Hasta 70' },
      { label: 'Atención prioritaria', value: 'En 24 h hábiles' },
    ],
    includesTierId: 'emprendimiento',
    features: [
      'Contabilidad mensual integral',
      'DIOT y contabilidad electrónica',
      'Declaraciones complementarias',
      'Corrección de CFDI',
      'Reporte mensual',
      'Sesión de seguimiento',
    ],
    note: 'Es el primer esquema con contabilidad mensual integral, DIOT, corrección de CFDI, reporte mensual y sesión de seguimiento: control completo sin necesitar todavía el nivel de Dirección Financiera.',
  },
  {
    id: 'direccion-financiera',
    name: 'Dirección Financiera',
    audience: 'Para empresas consolidadas con nómina y sucursales.',
    recommended: false,
    specs: [
      { label: 'Cuentas bancarias', value: 'Hasta 10' },
      { label: 'CFDI emitidos al mes', value: '71 en adelante' },
      { label: 'Atención prioritaria', value: 'Mismo día hábil' },
      { label: 'Sucursales incluidas', value: 'Hasta 3' },
      { label: 'Empleados en nómina incluidos', value: 'Hasta 10' },
    ],
    includesTierId: 'crecimiento-controlado',
    features: [
      'Conciliación CFDI',
      'Asesoría adicional',
      'Nómina incluida: cálculo semanal, quincenal o mensual',
      'Cuotas obrero-patronales y movimientos ante el IDSE',
      'Presentación del impuesto sobre nóminas',
    ],
    note: 'Incluye hasta 3 sucursales; las adicionales se cotizan aparte.',
  },
] as const satisfies readonly Tier[];

export const tiersFootnote =
  'Cada propuesta se personaliza tras un diagnóstico previo sin costo. Existen esquemas preferenciales por contratación trimestral o anual.';

/**
 * Opciones del selector "Etapa / Esquema de interés" del formulario de diagnóstico.
 * Es la fuente única para la UI y para el `z.enum` del endpoint /api/contact.
 */
export const interestOptions = [
  { id: 'emprendimiento', label: 'Emprendimiento' },
  { id: 'crecimiento-controlado', label: 'Crecimiento Controlado' },
  { id: 'direccion-financiera', label: 'Dirección Financiera' },
  { id: 'servicio-adicional', label: 'Servicio adicional' },
  { id: 'orientacion', label: 'Aún no lo sé / Necesito orientación' },
] as const satisfies readonly { id: string; label: string }[];

export type InterestId = (typeof interestOptions)[number]['id'];

/** Tupla no vacía de IDs, lista para `z.enum(interestIds)`. */
export const interestIds = interestOptions.map((o) => o.id) as [InterestId, ...InterestId[]];

export function getTier(id: TierId): Tier {
  const tier = tiers.find((t) => t.id === id);
  if (!tier) throw new Error(`Esquema desconocido: ${id}`);
  return tier;
}
