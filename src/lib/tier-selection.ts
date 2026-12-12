/**
 * Contrato de pre-selección de esquema entre las tarjetas de `#esquemas` y el
 * formulario de diagnóstico (isla React, Bloque 3).
 *
 * Flujo: el botón "Cotizar este esquema" (`data-select-tier="<id>"`) guarda el ID en
 * el punto de montaje (`data-selected-tier`) y en sessionStorage, y emite
 * `TIER_SELECT_EVENT` en `window`. La isla, que se hidrata con `client:visible`
 * (posiblemente después del clic), debe:
 *   1. Leer el valor inicial con `readSelectedTier()` al montarse.
 *   2. Escuchar `TIER_SELECT_EVENT` para cambios posteriores.
 */
import { interestIds, type InterestId } from '@/data/tiers';

export const TIER_SELECT_EVENT = 'as:select-tier';
export const TIER_STORAGE_KEY = 'as:selected-tier';
export const FORM_MOUNT_ID = 'diagnostico-form';
/** Ancla de la tarjeta del formulario: destino de "Cotizar este esquema" (aterriza sobre el formulario, también en móvil). */
export const FORM_ANCHOR_ID = 'formulario-diagnostico';

export interface TierSelectDetail {
  readonly tierId: InterestId;
}

export function isInterestId(value: unknown): value is InterestId {
  return typeof value === 'string' && (interestIds as readonly string[]).includes(value);
}

/** Valor seleccionado más reciente, o `null` si no hay uno válido. */
export function readSelectedTier(): InterestId | null {
  const fromMount = document.getElementById(FORM_MOUNT_ID)?.dataset['selectedTier'];
  if (isInterestId(fromMount)) return fromMount;
  try {
    const stored = sessionStorage.getItem(TIER_STORAGE_KEY);
    return isInterestId(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function selectTier(tierId: InterestId): void {
  const mount = document.getElementById(FORM_MOUNT_ID);
  if (mount) mount.dataset['selectedTier'] = tierId;
  try {
    sessionStorage.setItem(TIER_STORAGE_KEY, tierId);
  } catch {
    // Almacenamiento no disponible (modo privado estricto): basta con el atributo.
  }
  window.dispatchEvent(
    new CustomEvent<TierSelectDetail>(TIER_SELECT_EVENT, { detail: { tierId } }),
  );
}
