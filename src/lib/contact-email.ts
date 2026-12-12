/**
 * Plantilla del correo de diagnóstico (solo servidor: la importa `/api/contact`).
 * Todo valor de la persona se escapa antes de entrar al HTML y se limpia de caracteres
 * de control antes de usarse en cabeceras (prevención de inyección HTML y CRLF).
 */
import { siteConfig } from '@/data/site';
import { interestOptions } from '@/data/tiers';
import type { ContactFields } from '@/lib/contact-schema';

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapa `&`, `<`, `>`, `"` y `'` para insertar texto en HTML. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

/** Una sola línea: elimina `\r`, `\n` y cualquier otro carácter de control (cabeceras). */
export function toSingleLine(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Texto multilínea: normaliza saltos a `\n` y elimina otros caracteres de control. */
export function toMultiline(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f\u2028\u2029]/g, '')
    .trim();
}

export interface ContactEmail {
  readonly subject: string;
  readonly replyTo: string;
  readonly html: string;
  readonly text: string;
}

// Colores del correo: los clientes de correo no soportan variables CSS, así que se
// replican aquí los valores de los tokens de `global.css` (fuente de verdad).
const MAIL_COLORS = {
  ivory: '#f7f5f0',
  surface: '#ffffff',
  navy: '#0e1e36',
  gold: '#9e7e43',
  muted: '#525e6e',
  border: '#e2ddd2',
} as const;

export function buildContactEmail(data: ContactFields, receivedAt: Date): ContactEmail {
  const interestLabel =
    interestOptions.find((option) => option.id === data.interest)?.label ?? data.interest;

  const name = toSingleLine(data.name);
  const email = toSingleLine(data.email);
  const company = toSingleLine(data.company);
  const phone = toSingleLine(data.phone);
  const message = toMultiline(data.message);
  const dateLabel = new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Mexico_City',
  }).format(receivedAt);

  const subject = toSingleLine(`Nuevo diagnóstico: ${name} · ${interestLabel}`).slice(0, 200);

  const rows: ReadonlyArray<readonly [string, string]> = [
    ['Nombre', name],
    ['Empresa o giro', company || 'No indicado'],
    ['Correo', email],
    ['Teléfono / WhatsApp', phone],
    ['Interés', interestLabel],
    ['Recibido', dateLabel],
  ];

  const c = MAIL_COLORS;
  const rowsHtml = rows
    .map(
      ([label, value]) => `
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid ${c.border};color:${c.muted};font-size:13px;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
            <td style="padding:10px 0;border-bottom:1px solid ${c.border};color:${c.navy};font-size:15px;vertical-align:top;">${escapeHtml(value)}</td>
          </tr>`,
    )
    .join('');

  const messageHtml = message
    ? escapeHtml(message).replace(/\n/g, '<br>')
    : `<span style="color:${c.muted};">Sin mensaje.</span>`;

  const brand = escapeHtml(siteConfig.legalName);

  const html = `<!doctype html>
<html lang="es">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
  <body style="margin:0;padding:0;background:${c.ivory};font-family:Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.ivory};padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${c.surface};border:1px solid ${c.border};">
          <tr><td style="padding:32px 32px 8px;">
            <p style="margin:0;color:${c.gold};font-size:11px;letter-spacing:3px;text-transform:uppercase;">${brand}</p>
            <h1 style="margin:12px 0 0;color:${c.navy};font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;line-height:1.2;">Nueva solicitud de diagnóstico</h1>
            <div style="margin-top:20px;height:1px;background:${c.gold};width:48px;"></div>
          </td></tr>
          <tr><td style="padding:8px 32px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}
            </table>
          </td></tr>
          <tr><td style="padding:24px 32px 32px;">
            <p style="margin:0 0 8px;color:${c.muted};font-size:13px;">Mensaje</p>
            <p style="margin:0;color:${c.navy};font-size:15px;line-height:1.6;">${messageHtml}</p>
          </td></tr>
          <tr><td style="padding:16px 32px;border-top:1px solid ${c.border};color:${c.muted};font-size:12px;">
            Responde a este correo para contestar directamente al prospecto. La persona aceptó el Aviso de Privacidad.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const text = [
    `${siteConfig.legalName} — Nueva solicitud de diagnóstico`,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Mensaje:',
    message || 'Sin mensaje.',
    '',
    'Responde a este correo para contestar directamente al prospecto.',
    'La persona aceptó el Aviso de Privacidad.',
  ].join('\n');

  return { subject, replyTo: email, html, text };
}
