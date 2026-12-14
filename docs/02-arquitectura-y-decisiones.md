# Arquitectura Técnica y Registro de Decisiones (ADR)

Este documento registra el diseño técnico del sistema y justifica cada decisión de ingeniería para mantener trazabilidad, seguridad y cero deuda técnica innecesaria.

---

## 1. Registro de Decisiones Arquitectónicas (ADRs)

### ADR-01: Astro 7 con arquitectura de islas (React solo donde hay estado)
- **Contexto:** Un despacho contable necesita carga instantánea en móvil, máximo posicionamiento orgánico (SEO) y estética editorial sin el peso de una SPA completa.
- **Decisión:** Usar **Astro 7** en modo estático con adaptador de Vercel (**`@astrojs/vercel` 12**) únicamente para los endpoints de API del servidor, hidratando **React** (`@astrojs/react` 7) exclusivamente en la isla del asistente de diagnóstico. **`@astrojs/sitemap`** genera el sitemap a partir de `site` (`SITE_URL`).
- **Historial:** El proyecto se inició en Astro 5.18, pero la línea 5.x acumulaba advisories sin parche (RCE en optimización AVIF, SSRF por cabecera Host en páginas de error prerenderizadas, XSS en el renderizado y `x-astro-path` en `@astrojs/vercel` < 10.0.2) corregidos solo en Astro 6/7. Se migró a Astro 7 antes de construir secciones, con `npm audit` en 0 vulnerabilidades.
- **Consecuencias:** HTML puro en el 95% de la página (mínimo JavaScript enviado al navegador, objetivo >95 en Lighthouse).

### ADR-02: Capa de datos tipada en lugar de CMS
- **Contexto:** Los servicios contables y textos corporativos cambian rara vez y no existen precios públicos ni blog editorial.
- **Decisión:** Almacenar todo el contenido estructurado en `src/data/` mediante archivos TypeScript tipados (`site.ts`, `services.ts`, `tiers.ts`, `addons.ts`).
- **Consecuencias:** Cero dependencia de servicios externos de contenido, menor superficie de ataque, compilación instantánea y control total de versiones en Git.

### ADR-03: Sistema de diseño por tokens (Tailwind CSS)
- **Contexto:** Se requiere una estética consistente de lujo corporativo derivada del emblema del cliente.
- **Decisión:** Centralizar colores, tipografías serif/sans y escalas de espaciado en tokens CSS dentro de la configuración de Tailwind, evitando valores hexadecimales dispersos en los componentes.
- **Consecuencias:** Cualquier ajuste de contraste o marca se propaga en todo el sitio desde un solo punto.

### ADR-04: Captación de leads Serverless con validación y anti-spam
- **Contexto:** El formulario de diagnóstico es la única entrada de datos del usuario; es el principal vector de spam, abuso o fallos silenciosos.
- **Decisión:** Implementar un endpoint `POST /api/contact` ejecutado en servidor (Vercel Serverless Function) con:
  1. Validación estricta de esquema y tipos con **Zod**.
  2. Verificación de token **Cloudflare Turnstile** en servidor + campo *honeypot* oculto.
  3. Envío de correo estructurado vía API de **Resend** con `Reply-To` apuntando al prospecto.
  4. Sanitización/escape de entradas antes de construir el HTML del correo (prevención de inyección HTML/CRLF).
- **Implementación:**
  - **Esquema único** en `src/lib/contact-schema.ts` con `zod/mini` (API funcional de Zod 4, tree-shakeable): lo usan la isla y el endpoint, así cliente y servidor nunca divergen. Objeto estricto (campos ajenos → `400`), `interest` contra `interestIds` de `src/data/tiers.ts` y `privacyAccepted: z.literal(true)`. Los mensajes viven en `diagnosisFormContent.errors` (`src/data/sections.ts`).
  - **Variables de entorno tipadas** con `astro:env` (`env.schema` en `astro.config.mjs`): las llaves son `access: 'secret'` y se leen en tiempo de ejecución en el servidor; solo `PUBLIC_TURNSTILE_SITE_KEY` llega al navegador.
  - **Fail-closed:** sin `TURNSTILE_SECRET_KEY` o con Turnstile inaccesible → `503`; sin configuración de Resend → `503`. No existe bypass de Turnstile: en local se usan las llaves oficiales de prueba de Cloudflare (`.env.example`). `CONTACT_DEV_LOG_ONLY` solo evita el envío real de Resend bajo `astro dev` y se elimina del build de producción.
  - **Origen (CSRF):** en producción `Origin` debe coincidir con `SITE_URL` o con el host que sirve la petición.
  - **Isla React** `src/components/interactive/DiagnosisForm.tsx` (`client:visible`): carga Turnstile en modo explícito (`render=explicit`, tamaño `compact` si el contenedor mide < 300 px), reinicia el token tras un envío fallido y mantiene el botón deshabilitado hasta hidratar para que el formulario nunca se envíe de forma nativa.

### ADR-05: Endurecimiento de seguridad (Hardening HTTP)
- **Contexto:** Aunque el sitio no almacena contraseñas ni datos financieros sensibles, representa a una firma contable y la confianza técnica es parte del producto.
- **Decisión:** Configurar cabeceras de seguridad en `vercel.json`:
  - `Strict-Transport-Security` (HSTS)
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` restrictiva (cámara, micrófono, geolocalización deshabilitadas)
  - `Content-Security-Policy` (CSP) ajustada a fuentes propias y Cloudflare Turnstile:
    - **Páginas HTML:** definida en `security.csp` de `astro.config.mjs`; Astro calcula hashes de scripts/estilos inline y el adaptador (`staticHeaders: true`) la emite como cabecera HTTP por página. Sin `'unsafe-inline'`.
    - **`/api/*`:** CSP mínima `default-src 'none'` en `vercel.json` (respuestas JSON).
    - No se declara una CSP global en `vercel.json` para no duplicar/anular la CSP con hashes de las páginas.
    - **Turnstile:** `https://challenges.cloudflare.com` solo en `script-src` y `frame-src`; no requiere `connect-src` (la verificación ocurre dentro de su iframe y en el servidor vía `siteverify`).
    - **Desarrollo:** Astro 7 aplica la CSP también en `astro dev`, donde bloquea los estilos/scripts inline que inyecta Vite (CSS y HMR) y deja la página sin estilos ni islas hidratadas. Por ello `security.csp` se desactiva **solo** cuando el proceso es explícitamente el servidor de desarrollo local (`IS_LOCAL_DEV_SERVER` en `astro.config.mjs`: `process.argv` incluye `dev`, no incluye `build` y no existen `VERCEL` ni `CI`). El criterio es *fail-closed*: `astro build`, `astro check`, `astro preview` y cualquier build en Vercel/CI compilan siempre con la CSP estricta con hashes. La verificación de la CSP se hace contra el build de producción (`npm run build` + `astro preview`); `astro dev` sirve solo para revisión visual y funcional.
- **Secretos:** Toda llave (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) vive únicamente en `.env` local y variables de entorno de Vercel; jamás se prefija con `PUBLIC_` ni entra al historial de Git.

### ADR-06: Flujo Git y portabilidad multiplataforma (WSL2 ↔ macOS)
- **Contexto:** El desarrollo alternará entre Windows/WSL2 (Ubuntu) y macOS.
- **Decisión:**
  - Ramas: `main` (producción en Vercel) y `dev` (previsualización para revisión del cliente), trabajando cambios por ramas `feat/...` o `fix/...`.
  - Normalización de entorno mediante `.node-version`, `.gitattributes` (`eol=lf`) y `.editorconfig`.

---

## 2. Flujo de Datos del Formulario de Diagnóstico

```text
[Navegador / Isla React (DiagnosisForm)]
   │ 1. Validación con el esquema compartido + token Turnstile
   ▼
[POST /api/contact — Vercel Serverless]
   │ 2. Método POST (405) y Content-Type JSON (415)
   │ 3. Origin permitido en producción (403)
   │ 4. Cuerpo ≤ 16 KB, verificado antes y durante la lectura (413)
   │ 5. Honeypot lleno → 200 simulado, sin Turnstile ni Resend
   │ 6. Esquema estricto con Zod (400 con errores por campo)
   │ 7. Token contra siteverify de Turnstile, timeout 5 s (403 inválido / 503 sin servicio)
   │ 8. Escape HTML + limpieza CRLF y armado del correo HTML + texto plano
   ▼
[Resend API] ──► [Buzón del Despacho (con Reply-To al prospecto)]
   │
   ▼
[Respuesta JSON 200 / 400 / 403 / 405 / 413 / 415 / 502 / 503] ──► Feedback claro en UI
```

> No hay limitación por IP (`429`) en el endpoint: una función serverless sin almacenamiento compartido no puede aplicarla de forma fiable. Turnstile cubre el abuso automatizado; si hiciera falta, se agregaría una regla de rate limiting en el firewall de Vercel.
