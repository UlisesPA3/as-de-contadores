/**
 * Esquema único del formulario de diagnóstico: lo usan la isla `DiagnosisForm.tsx`
 * (validación en cliente) y el endpoint `POST /api/contact` (validación autoritativa),
 * para que ambos lados nunca diverjan.
 *
 * Se usa `zod/mini` (API funcional, tree-shakeable) porque este módulo viaja al navegador:
 * mismo motor de validación que Zod 4 con una fracción del peso.
 */
import * as z from 'zod/mini';
import { diagnosisFormContent } from '@/data/sections';
import { interestIds } from '@/data/tiers';

const msg = diagnosisFormContent.errors;

export const CONTACT_LIMITS = {
  name: 120,
  company: 120,
  email: 160,
  phone: 25,
  message: 1000,
  /** Los tokens de Turnstile miden ~2 KB como máximo. */
  turnstileToken: 2048,
  honeypot: 200,
} as const;

/** Tamaño máximo del cuerpo JSON aceptado por el endpoint (bytes). */
export const CONTACT_MAX_BODY_BYTES = 16 * 1024;

/** Nombre del campo trampa: atractivo para bots, invisible para personas. */
export const HONEYPOT_FIELD = 'website';

/** Caracteres permitidos en un teléfono: dígitos, espacios, `+`, guiones, puntos y paréntesis. */
const PHONE_PATTERN = /^\+?[\d\s().-]+$/;

const countDigits = (value: string) => value.replace(/\D/g, '').length;

/** Campos que captura la persona (se validan igual en cliente y servidor). */
export const contactFieldsSchema = z.strictObject(
  {
    name: z
      .string(msg.nameRequired)
      .check(
        z.trim(),
        z.minLength(2, msg.nameRequired),
        z.maxLength(CONTACT_LIMITS.name, msg.nameTooLong),
      ),
    company: z._default(
      z
        .string(msg.invalidField)
        .check(z.trim(), z.maxLength(CONTACT_LIMITS.company, msg.companyTooLong)),
      '',
    ),
    email: z
      .string(msg.emailRequired)
      .check(
        z.trim(),
        z.minLength(1, msg.emailRequired),
        z.maxLength(CONTACT_LIMITS.email, msg.emailTooLong),
        z.regex(z.regexes.email, msg.emailInvalid),
      ),
    phone: z
      .string(msg.phoneRequired)
      .check(
        z.trim(),
        z.minLength(1, msg.phoneRequired),
        z.maxLength(CONTACT_LIMITS.phone, msg.phoneTooLong),
        z.regex(PHONE_PATTERN, msg.phoneInvalid),
        z.refine((v) => countDigits(v) >= 8 && countDigits(v) <= 15, msg.phoneInvalid),
      ),
    interest: z.enum(interestIds, msg.interestRequired),
    message: z._default(
      z
        .string(msg.invalidField)
        .check(z.trim(), z.maxLength(CONTACT_LIMITS.message, msg.messageTooLong)),
      '',
    ),
    privacyAccepted: z.literal(true, msg.privacyRequired),
  },
  msg.unexpectedFields,
);

/** Cuerpo completo de `POST /api/contact`: campos + token anti-bot + honeypot. */
export const contactRequestSchema = z.extend(contactFieldsSchema, {
  turnstileToken: z
    .string(msg.turnstileRequired)
    .check(
      z.trim(),
      z.minLength(1, msg.turnstileRequired),
      z.maxLength(CONTACT_LIMITS.turnstileToken, msg.turnstileRequired),
    ),
  [HONEYPOT_FIELD]: z._default(
    z.string(msg.invalidField).check(z.maxLength(CONTACT_LIMITS.honeypot, msg.invalidField)),
    '',
  ),
});

export type ContactFieldsInput = z.input<typeof contactFieldsSchema>;
export type ContactFields = z.output<typeof contactFieldsSchema>;
export type ContactRequest = z.output<typeof contactRequestSchema>;
export type ContactField = keyof ContactFields;
export type ContactFieldErrors = Partial<Record<ContactField | 'turnstileToken', string>>;

/** Primer mensaje por campo, listo para mostrarse junto a cada control. */
export function toFieldErrors(error: z.core.$ZodError): ContactFieldErrors {
  const { fieldErrors } = z.flattenError(error);
  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(fieldErrors)) {
    const first = (messages as string[] | undefined)?.[0];
    if (first) result[field] = first;
  }
  return result as ContactFieldErrors;
}

/** Respuesta JSON del endpoint (contrato cliente ↔ servidor). */
export type ContactResponse =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly error:
        | 'validation'
        | 'turnstile'
        | 'forbidden'
        | 'payload_too_large'
        | 'unsupported_media_type'
        | 'method_not_allowed'
        | 'unavailable';
      readonly fieldErrors?: ContactFieldErrors;
    };
