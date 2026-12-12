/**
 * Asistente de diagnóstico (isla React, `client:visible`).
 *
 * - Se sincroniza con las tarjetas de #esquemas mediante `src/lib/tier-selection.ts`
 *   (valor inicial al hidratar + evento para clics posteriores).
 * - Valida con el mismo esquema que el endpoint (`src/lib/contact-schema.ts`).
 * - Carga Cloudflare Turnstile en modo explícito solo cuando la isla se hidrata.
 * - Sin estilos inline: todo con clases de Tailwind sobre los tokens de `global.css` (CSP).
 */
import { useCallback, useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { diagnosisFormContent as copy } from '@/data/sections';
import { siteConfig } from '@/data/site';
import { interestOptions, type InterestId } from '@/data/tiers';
import {
  CONTACT_LIMITS,
  HONEYPOT_FIELD,
  contactFieldsSchema,
  toFieldErrors,
  type ContactField,
  type ContactFieldErrors,
  type ContactResponse,
} from '@/lib/contact-schema';
import {
  TIER_SELECT_EVENT,
  isInterestId,
  readSelectedTier,
  type TierSelectDetail,
} from '@/lib/tier-selection';

// ── Cloudflare Turnstile (renderizado explícito) ─────────────────────────────

const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TURNSTILE_ACTION = 'diagnostico';

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'flexible' | 'compact';
  language?: string;
  'response-field'?: boolean;
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
  'timeout-callback'?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string | undefined;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileLoader: Promise<TurnstileApi> | null = null;

/** Inserta el script de Turnstile una sola vez (permitido por `script-src` de la CSP). */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileLoader) return turnstileLoader;
  turnstileLoader = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.addEventListener('load', () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('turnstile-missing'));
    });
    script.addEventListener('error', () => {
      turnstileLoader = null;
      script.remove();
      reject(new Error('turnstile-load-failed'));
    });
    document.head.appendChild(script);
  });
  return turnstileLoader;
}

// ── Estado del formulario ────────────────────────────────────────────────────

interface FormValues {
  name: string;
  company: string;
  email: string;
  phone: string;
  interest: InterestId | '';
  message: string;
  privacyAccepted: boolean;
  [HONEYPOT_FIELD]: string;
}

const EMPTY_VALUES: FormValues = {
  name: '',
  company: '',
  email: '',
  phone: '',
  interest: '',
  message: '',
  privacyAccepted: false,
  [HONEYPOT_FIELD]: '',
};

/** Orden visual: el foco va al primer campo inválido. */
const FIELD_ORDER: readonly ContactField[] = [
  'name',
  'company',
  'email',
  'phone',
  'interest',
  'message',
  'privacyAccepted',
];

type Status = 'idle' | 'submitting' | 'success' | 'error';
type TurnstileState = 'disabled' | 'loading' | 'ready' | 'failed';

interface Summary {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly interestLabel: string;
}

function validate(values: FormValues): { ok: true } | { ok: false; errors: ContactFieldErrors } {
  const { [HONEYPOT_FIELD]: _trap, ...fields } = values;
  const result = contactFieldsSchema.safeParse(fields);
  return result.success ? { ok: true } : { ok: false, errors: toFieldErrors(result.error) };
}

function interestLabelOf(id: InterestId | ''): string {
  return interestOptions.find((option) => option.id === id)?.label ?? '';
}

// ── Estilos (solo clases; tokens de global.css) ──────────────────────────────

const labelClass = 'block text-[0.8125rem] font-medium tracking-[0.01em] text-navy';
const controlBase =
  'block w-full rounded-none border-0 border-b bg-transparent px-0 py-2.5 text-base text-navy ' +
  'placeholder:text-muted/70 transition-[border-color,box-shadow] duration-200 ease-editorial ' +
  'focus:border-gold focus:shadow-[0_1px_0_0_var(--color-gold)] focus:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

function controlClass(hasError: boolean): string {
  return `${controlBase} ${hasError ? 'border-danger' : 'border-navy/25 hover:border-navy/50'}`;
}

// ── Componente ───────────────────────────────────────────────────────────────

export interface DiagnosisFormProps {
  /** `PUBLIC_TURNSTILE_SITE_KEY` (pública por diseño). Vacía = verificación no configurada. */
  readonly turnstileSiteKey: string;
  /** `import.meta.env.DEV`: habilita el aviso de modo desarrollo sin llave de Turnstile. */
  readonly isDev: boolean;
}

export default function DiagnosisForm({ turnstileSiteKey, isDev }: DiagnosisFormProps) {
  const uid = useId();
  const fieldId = (field: string) => `${uid}-${field}`;
  const errorId = (field: string) => `${uid}-${field}-error`;

  const [hydrated, setHydrated] = useState(false);
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedFromCard, setSelectedFromCard] = useState<InterestId | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  const [turnstileState, setTurnstileState] = useState<TurnstileState>(
    turnstileSiteKey ? 'loading' : 'disabled',
  );
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const turnstileWidget = useRef<string | undefined>(undefined);
  const successHeading = useRef<HTMLHeadingElement>(null);

  const verificationMissingInProd = !turnstileSiteKey && !isDev;

  // Sincronización con las tarjetas de esquemas (antes y después de hidratar).
  useEffect(() => {
    setHydrated(true);
    const applySelection = (tierId: InterestId) => {
      setValues((prev) => ({ ...prev, interest: tierId }));
      setErrors(({ interest: _cleared, ...rest }) => rest);
      setSelectedFromCard(tierId);
    };
    const initial = readSelectedTier();
    if (initial) applySelection(initial);

    const onSelect = (event: Event) => {
      const tierId = (event as CustomEvent<TierSelectDetail>).detail?.tierId;
      if (isInterestId(tierId)) applySelection(tierId);
    };
    window.addEventListener(TIER_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(TIER_SELECT_EVENT, onSelect);
  }, []);

  // Widget de Turnstile: se monta con el formulario y se retira al mostrar el éxito.
  const showForm = status !== 'success';
  useEffect(() => {
    if (!turnstileSiteKey || !showForm) return;
    let cancelled = false;
    setTurnstileState('loading');

    loadTurnstile()
      .then((turnstile) => {
        const container = turnstileContainer.current;
        if (cancelled || !container) return;
        turnstileWidget.current = turnstile.render(container, {
          sitekey: turnstileSiteKey,
          action: TURNSTILE_ACTION,
          theme: 'light',
          // `flexible` requiere al menos 300 px; en móviles estrechos se usa `compact`.
          size: container.clientWidth < 300 ? 'compact' : 'flexible',
          language: 'es',
          'response-field': false,
          callback: (token) => {
            setTurnstileToken(token);
            setTurnstileState('ready');
          },
          'expired-callback': () => setTurnstileToken(''),
          'timeout-callback': () => setTurnstileToken(''),
          'error-callback': () => {
            setTurnstileToken('');
            setTurnstileState('failed');
          },
        });
        setTurnstileState('ready');
      })
      .catch(() => {
        if (!cancelled) setTurnstileState('failed');
      });

    return () => {
      cancelled = true;
      if (turnstileWidget.current && window.turnstile) {
        window.turnstile.remove(turnstileWidget.current);
      }
      turnstileWidget.current = undefined;
      setTurnstileToken('');
    };
  }, [turnstileSiteKey, showForm]);

  const resetTurnstile = useCallback(() => {
    setTurnstileToken('');
    if (turnstileWidget.current && window.turnstile) {
      window.turnstile.reset(turnstileWidget.current);
    }
  }, []);

  useEffect(() => {
    if (status === 'success') successHeading.current?.focus();
  }, [status]);

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (field === 'interest') setSelectedFromCard(null);
    // Tras el primer intento, la validación acompaña la escritura.
    if (attempted) {
      const result = validate(next);
      setErrors(result.ok ? {} : result.errors);
      // El aviso general desaparece en cuanto ya no hay campos por corregir.
      if (result.ok && status === 'error' && statusMessage === copy.status.invalid) {
        setStatus('idle');
        setStatusMessage('');
      }
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting' || !hydrated) return;
    setAttempted(true);

    const result = validate(values);
    if (!result.ok) {
      setErrors(result.errors);
      setStatus('error');
      setStatusMessage(copy.status.invalid);
      const first = FIELD_ORDER.find((field) => result.errors[field]);
      if (first) document.getElementById(fieldId(first))?.focus();
      return;
    }
    setErrors({});

    if (turnstileSiteKey && !turnstileToken) {
      setStatus('error');
      setStatusMessage(copy.status.turnstileMissing);
      return;
    }

    setStatus('submitting');
    setStatusMessage(copy.submittingLabel);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, turnstileToken }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await response.json().catch(() => null)) as ContactResponse | null;

      if (response.ok && data?.ok) {
        setSummary({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          interestLabel: interestLabelOf(values.interest),
        });
        setStatus('success');
        setStatusMessage(copy.success.eyebrow);
        return;
      }

      resetTurnstile();
      setStatus('error');
      const fieldErrors = data && !data.ok ? data.fieldErrors : undefined;
      if (response.status === 400 && fieldErrors) {
        const { turnstileToken: tokenError, ...rest } = fieldErrors;
        setErrors(rest);
        const onlyToken = tokenError && Object.keys(rest).length === 0;
        setStatusMessage(onlyToken ? copy.status.turnstileMissing : copy.status.invalid);
        const first = FIELD_ORDER.find((field) => rest[field]);
        if (first) document.getElementById(fieldId(first))?.focus();
      } else if (response.status === 403) {
        setStatusMessage(copy.status.turnstileRejected);
      } else {
        setStatusMessage(copy.status.unavailable);
      }
    } catch {
      resetTurnstile();
      setStatus('error');
      setStatusMessage(copy.status.network);
    }
  }

  function startOver() {
    setValues(EMPTY_VALUES);
    setErrors({});
    setAttempted(false);
    setSelectedFromCard(null);
    setSummary(null);
    setStatus('idle');
    setStatusMessage('');
  }

  // ── Render: éxito ──────────────────────────────────────────────────────────
  if (status === 'success' && summary) {
    const rows: ReadonlyArray<readonly [string, string]> = [
      [copy.success.summaryName, summary.name],
      [copy.success.summaryEmail, summary.email],
      [copy.success.summaryPhone, summary.phone],
      [copy.success.summaryInterest, summary.interestLabel],
    ];
    return (
      <div className="animate-[form-enter_500ms_var(--ease-editorial)_both]">
        <p className="text-[0.6875rem] font-medium tracking-[var(--tracking-eyebrow)] text-gold uppercase">
          {copy.success.eyebrow}
        </p>
        <h4
          ref={successHeading}
          tabIndex={-1}
          className="mt-4 font-display text-[1.75rem] leading-tight font-medium text-navy outline-none sm:text-[2rem]"
        >
          {copy.success.heading}
        </h4>
        <span className="mt-6 block h-px w-12 bg-gold" aria-hidden="true" />
        <p className="mt-6 max-w-[34rem] leading-relaxed text-muted">{copy.success.body}</p>

        <h5 className="mt-10 font-sans text-xs font-medium tracking-[0.08em] text-gold uppercase">
          {copy.success.summaryHeading}
        </h5>
        <dl className="mt-3 border-t border-border">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col gap-1 border-b border-border py-3 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <dt className="text-[0.8125rem] text-muted sm:w-28 sm:shrink-0">{label}</dt>
              <dd className="break-words text-navy [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>

        <button type="button" onClick={startOver} className="btn btn-secondary mt-10 w-full sm:w-auto">
          {copy.success.resetLabel}
        </button>
        <div className="sr-only" role="status" aria-live="polite">
          {statusMessage}
        </div>
      </div>
    );
  }

  // ── Render: formulario ─────────────────────────────────────────────────────
  const describedBy = (field: ContactField, ...extra: string[]) =>
    [errors[field] ? errorId(field) : null, ...extra].filter(Boolean).join(' ') || undefined;

  const fieldError = (field: ContactField) =>
    errors[field] ? (
      <p id={errorId(field)} className="mt-2 text-[0.8125rem] leading-snug text-danger">
        {errors[field]}
      </p>
    ) : null;

  const optional = <span className="font-normal text-muted"> {copy.optionalLabel}</span>;
  const submitting = status === 'submitting';
  const canSubmit = hydrated && !submitting && !verificationMissingInProd;
  const counterId = fieldId('message-counter');

  const textField = (
    field: 'name' | 'company' | 'email' | 'phone',
    options: {
      type: 'text' | 'email' | 'tel';
      autoComplete: string;
      required: boolean;
      inputMode?: 'text' | 'email' | 'tel';
    },
  ) => (
    <div>
      <label htmlFor={fieldId(field)} className={labelClass}>
        {copy.fields[field].label}
        {!options.required && optional}
      </label>
      <input
        id={fieldId(field)}
        name={field}
        type={options.type}
        inputMode={options.inputMode}
        autoComplete={options.autoComplete}
        required={options.required}
        aria-required={options.required || undefined}
        maxLength={CONTACT_LIMITS[field]}
        placeholder={copy.fields[field].placeholder}
        value={values[field]}
        onChange={(e) => update(field, e.target.value)}
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={describedBy(field)}
        disabled={submitting}
        className={`mt-1.5 ${controlClass(Boolean(errors[field]))}`}
      />
      {fieldError(field)}
    </div>
  );

  return (
    <form
      method="post"
      action="/api/contact"
      noValidate
      onSubmit={handleSubmit}
      aria-busy={submitting || undefined}
      className="relative"
    >
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        {textField('name', { type: 'text', autoComplete: 'name', required: true })}
        {textField('company', { type: 'text', autoComplete: 'organization', required: false })}
        {textField('email', {
          type: 'email',
          autoComplete: 'email',
          required: true,
          inputMode: 'email',
        })}
        {textField('phone', { type: 'tel', autoComplete: 'tel', required: true, inputMode: 'tel' })}

        <div className="sm:col-span-2">
          <label htmlFor={fieldId('interest')} className={labelClass}>
            {copy.fields.interest.label}
          </label>
          <div className="relative mt-1.5">
            <select
              id={fieldId('interest')}
              name="interest"
              required
              aria-required
              value={values.interest}
              onChange={(e) => update('interest', isInterestId(e.target.value) ? e.target.value : '')}
              aria-invalid={errors.interest ? true : undefined}
              aria-describedby={describedBy(
                'interest',
                ...(selectedFromCard ? [fieldId('interest-tag')] : []),
              )}
              disabled={submitting}
              className={`cursor-pointer appearance-none pr-8 ${controlClass(Boolean(errors.interest))} ${
                values.interest ? '' : 'text-muted'
              }`}
            >
              <option value="" disabled>
                {copy.fields.interest.placeholder}
              </option>
              {interestOptions.map((option) => (
                <option key={option.id} value={option.id} className="text-navy">
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.25}
              className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-gold"
            />
          </div>
          <div aria-live="polite" className="min-h-0">
            {selectedFromCard && (
              <p
                key={selectedFromCard}
                id={fieldId('interest-tag')}
                className="mt-3 inline-flex animate-[form-enter_450ms_var(--ease-editorial)_both] items-center gap-2 border border-gold/45 bg-gold/[0.07] px-3 py-1.5 text-[0.75rem] text-navy"
              >
                <Check aria-hidden="true" strokeWidth={1.5} className="size-3.5 shrink-0 text-gold" />
                <span>
                  <span className="text-muted">{copy.selectedFromCardLabel}:</span>{' '}
                  <span className="font-medium">{interestLabelOf(selectedFromCard)}</span>
                </span>
              </p>
            )}
          </div>
          {fieldError('interest')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={fieldId('message')} className={labelClass}>
            {copy.fields.message.label}
            {optional}
          </label>
          <textarea
            id={fieldId('message')}
            name="message"
            rows={4}
            maxLength={CONTACT_LIMITS.message}
            placeholder={copy.fields.message.placeholder}
            value={values.message}
            onChange={(e) => update('message', e.target.value)}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy('message', counterId)}
            disabled={submitting}
            className={`mt-1.5 resize-y ${controlClass(Boolean(errors.message))}`}
          />
          <div className="mt-2 flex items-start justify-between gap-4">
            <div className="min-w-0">{fieldError('message')}</div>
            <p id={counterId} className="shrink-0 text-[0.75rem] text-muted tabular-nums">
              {values.message.length} {copy.counterSeparator} {CONTACT_LIMITS.message}{' '}
              <span className="sr-only">{copy.counterSuffix}</span>
            </p>
          </div>
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-start gap-3">
            <input
              id={fieldId('privacyAccepted')}
              name="privacyAccepted"
              type="checkbox"
              required
              aria-required
              checked={values.privacyAccepted}
              onChange={(e) => update('privacyAccepted', e.target.checked)}
              aria-invalid={errors.privacyAccepted ? true : undefined}
              aria-describedby={describedBy('privacyAccepted')}
              disabled={submitting}
              className="mt-0.5 size-[1.125rem] shrink-0 cursor-pointer accent-navy"
            />
            <label htmlFor={fieldId('privacyAccepted')} className="text-sm leading-relaxed text-navy">
              {copy.privacyPrefix}{' '}
              <a
                href={copy.privacyHref}
                target="_blank"
                rel="noopener"
                className="link-brass font-medium text-navy underline decoration-gold/50 underline-offset-4 hover:text-gold"
              >
                {copy.privacyLinkLabel}
              </a>
              .
            </label>
          </div>
          {fieldError('privacyAccepted')}
        </div>
      </div>

      {/* Honeypot: fuera de pantalla (no `display:none`), fuera del orden de tabulación
          y oculto para tecnologías de asistencia. Las personas nunca lo ven. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={fieldId(HONEYPOT_FIELD)}>{copy.honeypotLabel}</label>
        <input
          id={fieldId(HONEYPOT_FIELD)}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values[HONEYPOT_FIELD]}
          onChange={(e) => setValues((prev) => ({ ...prev, [HONEYPOT_FIELD]: e.target.value }))}
        />
      </div>

      <div className="mt-9 border-t border-border pt-8">
        {turnstileSiteKey ? (
          <div>
            <p className="sr-only">{copy.turnstileLabel}</p>
            <div ref={turnstileContainer} className="min-h-[65px] w-full max-w-full" />
            {turnstileState === 'loading' && (
              <p className="text-[0.8125rem] text-muted">{copy.turnstileLoading}</p>
            )}
            {turnstileState === 'failed' && (
              <p className="mt-2 text-[0.8125rem] text-danger">{copy.turnstileUnavailable}</p>
            )}
          </div>
        ) : isDev ? (
          <p className="border border-dashed border-gold/60 px-4 py-3 text-[0.8125rem] leading-relaxed text-muted">
            {copy.turnstileDevNotice}
          </p>
        ) : (
          <p className="text-[0.8125rem] text-danger">{copy.turnstileUnavailable}</p>
        )}

        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="status"
            aria-live="polite"
            className={`min-h-5 text-sm leading-snug ${
              status === 'error' ? 'border-l border-danger pl-3 text-danger' : 'text-muted'
            } ${statusMessage ? '' : 'sr-only'}`}
          >
            {hydrated ? statusMessage : copy.hydratingNote}
          </div>
          <button
            type="submit"
            disabled={!canSubmit}
            className="btn btn-primary w-full shrink-0 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {submitting && (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border border-ivory/30 border-t-ivory"
              />
            )}
            {submitting ? copy.submittingLabel : copy.submitLabel}
          </button>
        </div>
        {verificationMissingInProd && (
          <p className="mt-4 text-sm text-muted">
            {siteConfig.phones.map((phone) => phone.display).join(' · ')}
          </p>
        )}
      </div>
    </form>
  );
}
