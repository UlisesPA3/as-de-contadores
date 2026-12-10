/**
 * Pilares de servicio (documento oficial del despacho, sección "Planes de contabilidad").
 * Regla de negocio: sin precios, montos ni tarifas.
 */

export type PillarId = 'fiscal' | 'contable' | 'nomina';

export interface ServiceItem {
  readonly id: string;
  readonly label: string;
}

export interface ServicePillar {
  readonly id: PillarId;
  /** Numeración editorial "01 / 02 / 03". */
  readonly number: string;
  readonly title: string;
  readonly summary: string;
  readonly items: readonly ServiceItem[];
}

export const servicePillars = [
  {
    id: 'fiscal',
    number: '01',
    title: 'Fiscal',
    summary: 'Cumplimiento puntual ante el SAT, sin sorpresas ni recargos evitables.',
    items: [
      { id: 'opinion-cumplimiento', label: 'Opinión de cumplimiento' },
      { id: 'declaraciones-mensuales', label: 'Declaraciones mensuales' },
      { id: 'declaracion-anual', label: 'Declaración anual' },
      { id: 'pagos-provisionales', label: 'Pagos provisionales' },
      { id: 'declaraciones-complementarias', label: 'Declaraciones complementarias' },
      { id: 'diot-contabilidad-electronica', label: 'DIOT y contabilidad electrónica' },
    ],
  },
  {
    id: 'contable',
    number: '02',
    title: 'Contable',
    summary: 'Control contable completo y reportes claros para decidir con información.',
    items: [
      { id: 'contabilidad-mensual-integral', label: 'Contabilidad mensual integral' },
      { id: 'gestion-correccion-cfdi', label: 'Gestión y corrección de CFDI' },
      { id: 'conciliacion-cfdi', label: 'Conciliación CFDI' },
      { id: 'reporte-mensual', label: 'Reporte mensual' },
      { id: 'sesion-seguimiento', label: 'Sesión de seguimiento' },
      { id: 'cobertura-sucursales', label: 'Cobertura para sucursales' },
    ],
  },
  {
    id: 'nomina',
    number: '03',
    title: 'Nómina',
    summary: 'Nómina calculada y presentada en tiempo, con cumplimiento ante el IMSS.',
    items: [
      { id: 'calculo-nomina', label: 'Cálculo de nómina semanal, quincenal o mensual' },
      { id: 'cuotas-obrero-patronales', label: 'Cálculo de cuotas obrero-patronales' },
      { id: 'movimientos-idse', label: 'Altas, bajas y modificaciones ante el IDSE' },
      { id: 'impuesto-sobre-nominas', label: 'Presentación del impuesto sobre nóminas' },
    ],
  },
] as const satisfies readonly ServicePillar[];
