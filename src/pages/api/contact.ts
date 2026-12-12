/**
 * POST /api/contact — Recepción del formulario de diagnóstico (ADR-04).
 *
 * Defensa en profundidad, en este orden (lo barato primero):
 *   1. Solo POST (405) con `Content-Type: application/json` (415).
 *   2. Origen: en producción `Origin` debe coincidir con `SITE_URL` o con el host servido (403).
 *   3. Tamaño: máximo 16 KB, comprobado antes y durante la lectura del cuerpo (413).
 *   4. Honeypot: si trae contenido se simula éxito (200) sin tocar Turnstile ni Resend.
 *   5. Validación estricta con Zod (400 con errores por campo).
 *   6. Cloudflare Turnstile en servidor, fail-closed (403 token inválido, 503 sin configuración).
 *   7. Escape HTML + limpieza CRLF y envío por Resend (502/503 genéricos ante fallos).
 */
import type { APIRoute } from 'astro';
import {
  CONTACT_FROM_EMAIL,
  CONTACT_TO_EMAIL,
  CONTACT_DEV_LOG_ONLY,
  RESEND_API_KEY,
  TURNSTILE_SECRET_KEY,
} from 'astro:env/server';
import { Resend } from 'resend';
import {
  CONTACT_MAX_BODY_BYTES,
  HONEYPOT_FIELD,
  contactRequestSchema,
  toFieldErrors,
  type ContactResponse,
} from '@/lib/contact-schema';
import { buildContactEmail, toSingleLine } from '@/lib/contact-email';

export const prerender = false;

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 5_000;
const RESEND_TIMEOUT_MS = 8_000;

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
} as const;

function json(body: ContactResponse, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });
}

/** Registro mínimo para operación: nunca datos personales, tokens ni llaves. */
function logIssue(event: string, detail?: string): void {
  console.warn(`[api/contact] ${event}${detail ? `: ${detail}` : ''}`);
}

// ── Origen (CSRF) ────────────────────────────────────────────────────────────

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const allowed = new Set<string>([new URL(request.url).origin]);
  if (import.meta.env.SITE) allowed.add(new URL(import.meta.env.SITE).origin);
  return allowed.has(origin);
}

// ── Cuerpo con límite de tamaño ──────────────────────────────────────────────

class PayloadTooLargeError extends Error {}

/** Lee el cuerpo como texto abortando en cuanto supera el límite (no confía en Content-Length). */
async function readBodyWithLimit(request: Request, limit: number): Promise<string> {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(declared) && declared > limit) throw new PayloadTooLargeError();
  if (!request.body) return '';

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > limit) {
      await reader.cancel().catch(() => undefined);
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

// ── Cloudflare Turnstile ─────────────────────────────────────────────────────

function getClientIp(request: Request): string | undefined {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || request.headers.get('x-real-ip')?.trim();
  // Solo caracteres de IPv4/IPv6; cualquier otra cosa se descarta.
  return ip && /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : undefined;
}

type TurnstileResult = 'valid' | 'invalid' | 'unavailable';

async function verifyTurnstile(token: string, ip: string | undefined): Promise<TurnstileResult> {
  if (!TURNSTILE_SECRET_KEY) {
    logIssue('turnstile-misconfigured', 'falta TURNSTILE_SECRET_KEY');
    return 'unavailable';
  }
  const form = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token });
  if (ip) form.set('remoteip', ip);

  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });
    if (!response.ok) {
      logIssue('turnstile-http', String(response.status));
      return 'unavailable';
    }
    const outcome = (await response.json()) as { success?: unknown; 'error-codes'?: unknown };
    if (outcome.success === true) return 'valid';
    const codes = Array.isArray(outcome['error-codes']) ? outcome['error-codes'].join(',') : '';
    // Errores de configuración del secreto: fallo del servidor, no de la persona.
    if (/invalid-input-secret|missing-input-secret/.test(codes)) {
      logIssue('turnstile-misconfigured', codes);
      return 'unavailable';
    }
    return 'invalid';
  } catch (error) {
    logIssue('turnstile-unreachable', error instanceof Error ? error.name : 'unknown');
    return 'unavailable';
  }
}

// ── Resend ───────────────────────────────────────────────────────────────────

type SendResult = 'sent' | 'failed' | 'unavailable';

function parseRecipients(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((address) => toSingleLine(address))
    .filter(Boolean);
}

async function sendEmail(email: ReturnType<typeof buildContactEmail>): Promise<SendResult> {
  // Modo de prueba local: solo con `astro dev` y activado explícitamente en `.env`.
  // En producción `import.meta.env.DEV` es `false` en compilación y esta rama no existe.
  if (import.meta.env.DEV && CONTACT_DEV_LOG_ONLY) {
    console.info(`[api/contact] DEV: correo no enviado (CONTACT_DEV_LOG_ONLY). Asunto: ${email.subject}`);
    return 'sent';
  }

  const to = parseRecipients(CONTACT_TO_EMAIL);
  const from = CONTACT_FROM_EMAIL ? toSingleLine(CONTACT_FROM_EMAIL) : '';
  if (!RESEND_API_KEY || !from || to.length === 0) {
    logIssue('resend-misconfigured', 'faltan RESEND_API_KEY, CONTACT_FROM_EMAIL o CONTACT_TO_EMAIL');
    return 'unavailable';
  }

  const resend = new Resend(RESEND_API_KEY);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'timeout'>((resolve) => {
    timer = setTimeout(() => resolve('timeout'), RESEND_TIMEOUT_MS);
  });

  try {
    const result = await Promise.race([
      resend.emails.send({
        from,
        to,
        replyTo: email.replyTo,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
      timeout,
    ]);
    if (result === 'timeout') {
      logIssue('resend-timeout');
      return 'failed';
    }
    if (result.error) {
      logIssue('resend-error', result.error.name);
      return 'failed';
    }
    return 'sent';
  } catch (error) {
    logIssue('resend-exception', error instanceof Error ? error.name : 'unknown');
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}

// ── Manejadores ──────────────────────────────────────────────────────────────

export const POST: APIRoute = async ({ request }) => {
  const contentType = request.headers.get('content-type') ?? '';
  if (!/^application\/json\s*(;|$)/i.test(contentType)) {
    return json({ ok: false, error: 'unsupported_media_type' }, 415);
  }

  if (!import.meta.env.DEV && !isAllowedOrigin(request)) {
    return json({ ok: false, error: 'forbidden' }, 403);
  }

  let raw: string;
  try {
    raw = await readBodyWithLimit(request, CONTACT_MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return json({ ok: false, error: 'payload_too_large' }, 413);
    }
    return json({ ok: false, error: 'validation' }, 400);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'validation' }, 400);
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return json({ ok: false, error: 'validation' }, 400);
  }

  // Honeypot: éxito simulado, sin verificar ni enviar nada.
  const honeypot = (payload as Record<string, unknown>)[HONEYPOT_FIELD];
  const honeypotEmpty =
    honeypot === undefined || (typeof honeypot === 'string' && honeypot.trim() === '');
  if (!honeypotEmpty) return json({ ok: true }, 200);

  const parsed = contactRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return json({ ok: false, error: 'validation', fieldErrors: toFieldErrors(parsed.error) }, 400);
  }

  const { turnstileToken, [HONEYPOT_FIELD]: _honeypot, ...fields } = parsed.data;

  const verification = await verifyTurnstile(turnstileToken, getClientIp(request));
  if (verification === 'unavailable') return json({ ok: false, error: 'unavailable' }, 503);
  if (verification === 'invalid') return json({ ok: false, error: 'turnstile' }, 403);

  const sent = await sendEmail(buildContactEmail(fields, new Date()));
  if (sent === 'unavailable') return json({ ok: false, error: 'unavailable' }, 503);
  if (sent === 'failed') return json({ ok: false, error: 'unavailable' }, 502);

  return json({ ok: true }, 200);
};

/** Cualquier otro método: 405 con la cabecera `Allow` obligatoria. */
export const ALL: APIRoute = () =>
  json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
