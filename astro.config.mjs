// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// TODO: reemplazar con el dominio real del cliente antes de producción.
const SITE_URL = process.env.SITE_URL ?? 'https://as-de-contadores.vercel.app';

const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

// La CSP de Astro 7 también se aplica en `astro dev`, donde bloquea los <style>/<script>
// inline que inyecta Vite (CSS y HMR) y deja la página sin estilos ni islas hidratadas.
// Fail-closed: la CSP solo se desactiva cuando el proceso es EXPLÍCITAMENTE el servidor de
// desarrollo local. Cualquier otro comando (`astro build`, `astro check`, `astro preview`)
// y cualquier entorno de Vercel/CI compilan siempre con la CSP estricta.
const IS_LOCAL_DEV_SERVER =
  process.argv.includes('dev') &&
  !process.argv.includes('build') &&
  !process.env.VERCEL &&
  !process.env.CI;

export default defineConfig({
  site: SITE_URL,
  // Estático por defecto; solo los endpoints /api/* usan `export const prerender = false`.
  output: 'static',
  adapter: vercel({
    // Emite la CSP con hashes de cada página como cabecera HTTP real (no solo <meta>).
    staticHeaders: true,
  }),
  integrations: [
    react(),
    sitemap({
      // Páginas sin valor de indexación quedan fuera del sitemap.
      filter: (page) => !/\/(404|500)\/?$/.test(new URL(page).pathname),
    }),
  ],
  // Variables de entorno tipadas (ver .env.example). Las `secret` se leen en tiempo de
  // ejecución en el servidor y nunca se incrustan en el bundle del cliente.
  env: {
    schema: {
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Solo surte efecto con `astro dev` (import.meta.env.DEV); en producción se ignora.
      CONTACT_DEV_LOG_ONLY: envField.boolean({
        context: 'server',
        access: 'secret',
        default: false,
      }),
    },
    validateSecrets: false,
  },
  trailingSlash: 'ignore',
  markdown: {
    // Sin Markdown en el sitio; Shiki usa estilos inline incompatibles con la CSP.
    syntaxHighlight: false,
  },
  build: {
    // Todo el CSS sale como archivo propio: evita <style> inline y simplifica la CSP.
    inlineStylesheets: 'never',
  },
  security: {
    // Astro calcula hashes de sus scripts/estilos inline (p. ej. hidratación de islas) y el
    // adaptador la emite como cabecera por página. Es la ÚNICA CSP de las páginas HTML:
    // vercel.json solo define `default-src 'none'` para /api/* (ADR-05).
    // Turnstile: su script (script-src) y su iframe (frame-src). No requiere connect-src:
    // la verificación ocurre dentro del iframe y en el servidor (siteverify).
    // Desactivada únicamente en `astro dev` local (ver IS_LOCAL_DEV_SERVER).
    csp: IS_LOCAL_DEV_SERVER
      ? false
      : {
          algorithm: 'SHA-256',
          directives: [
            "default-src 'self'",
            "img-src 'self' data:",
            "font-src 'self'",
            "connect-src 'self'",
            `frame-src ${TURNSTILE_ORIGIN}`,
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "object-src 'none'",
            "manifest-src 'self'",
            "worker-src 'self'",
            'upgrade-insecure-requests',
          ],
          scriptDirective: {
            resources: ["'self'", TURNSTILE_ORIGIN],
          },
          styleDirective: {
            resources: ["'self'"],
          },
        },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
