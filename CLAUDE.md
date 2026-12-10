# CLAUDE.md — Reglas del Proyecto AS de Contadores S.C.

Antes de realizar cambios estructurales o de diseño, lee siempre `docs/SPEC.md`, `docs/01-alcance-y-requerimientos.md` y `docs/02-arquitectura-y-decisiones.md`.

## 1. Stack y Arquitectura Obligatoria
- **Framework:** Astro 7 (modo estático por defecto; `export const prerender = false` únicamente en endpoints `/api/*`).
- **Despliegue:** `@astrojs/vercel` 12 con `staticHeaders: true` (la CSP con hashes de cada página se emite como cabecera HTTP).
- **SEO:** `@astrojs/sitemap` genera `sitemap-index.xml` (referenciado en `public/robots.txt`); `site` se define en `astro.config.mjs` (variable `SITE_URL`).
- **Node:** versión fijada en `.node-version` (mínimo exigido por Astro 7: `>=22.23.4`).
- **Estilos:** Tailwind CSS + tokens definidos en `src/styles/global.css`. Nunca dispersar colores hexadecimales arbitrarios fuera de los tokens.
- **Interactividad:** React únicamente en islas específicas (`src/components/interactive/*`) con hidratación diferida (`client:visible` o `client:idle`).
- **Contenido:** 100% tipado en `src/data/*.ts`. Nunca hardcodear teléfonos, correos ni textos comerciales repetidos dentro de componentes.
- **Fuentes:** Auto-hospedadas con `@fontsource` (sin CDN de Google Fonts).

## 2. Reglas de Negocio Inviolables
- **PROHIBIDO mostrar precios, montos o tarifas** en cualquier texto, componente o metadato del sitio.
- Los correos actuales del borrador (`asegundo@as.com`, `jalonso@as.com`) son **placeholders** hasta adquirir el dominio real; centralízalos en `src/data/site.ts` con un comentario claro `TODO: reemplazar con dominio real antes de producción`.
- WhatsApp debe quedar controlado por una bandera `whatsapp.enabled` en `src/data/site.ts` (por defecto `false`). Si está activo, estilizarlo de forma discreta acorde a la paleta; nunca como botón verde flotante.

## 3. Estándares de Diseño (Plugin `frontend-design`)
- Aplica principios de diseño editorial *Quiet Luxury* (tipografía serif con jerarquía, espacio negativo generoso, líneas finas de `1px`, micro-interacciones sutiles).
- Diseña primero para **móvil (`375px`)** y escala limpiamente a escritorio (`1440px`).
- Respeta siempre `@media (prefers-reduced-motion: reduce)`.
- No agregues imágenes de stock ni librerías pesadas sin justificación explícita.

## 4. Estándares de Seguridad (Plugin `security-guidance`)
- Ninguna llave secreta (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) puede vivir en el código ni tener prefijo `PUBLIC_`. Mantén `.env.example` sincronizado.
- Todo input en `src/pages/api/contact.ts` debe:
  1. Validarse con **Zod** (longitudes máximas, formato de email, enum estricto para esquemas).
  2. Verificar honeypot y token de **Cloudflare Turnstile** en servidor (permitiendo modo mock controlado solo cuando `import.meta.env.DEV` y explícitamente configurado, jamás en producción).
  3. Escapar caracteres HTML (`&`, `<`, `>`, `"`, `'`) antes de construir el cuerpo del correo para prevenir HTML injection.
- Mantener `vercel.json` con cabeceras estrictas: `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y `Content-Security-Policy` (CSP `default-src 'none'` para `/api/*`).
- La CSP de las páginas HTML se define **solo** en `security.csp` de `astro.config.mjs` (hashes automáticos de scripts/estilos inline). No declarar otra CSP global en `vercel.json`: duplicarla anularía los hashes. Nunca agregar `'unsafe-inline'` a `scriptDirective`/`styleDirective`.
- Los `overrides` de `package.json` existen solo para forzar versiones parcheadas de dependencias transitivas (`npm audit`); revisarlos y retirarlos cuando los paquetes padre publiquen la corrección.
- Nunca subir ni referenciar archivos de `referencias-cliente/`.

## 5. Verificación y Calidad (Plugin `playwright`)
Antes de dar por terminada cualquier fase visual o funcional:
1. Ejecuta `npm run build` y verifica cero errores de TypeScript/Astro.
2. Usa **Playwright** contra el servidor local para inspeccionar capturas en **móvil (`375x812`)** y **escritorio (`1440x900`)**, comprobando alineación, legibilidad del logo, contraste, ausencia de scroll horizontal y funcionamiento del flujo de selección de esquema → formulario.
3. No entregues cambios sin confirmar que no se rompió el build ni la seguridad.

## 6. Convenciones de Git
- Commits descriptivos en español siguiendo Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `chore:`, `security:`).
- Nunca hagas `git push` sin confirmación explícita del desarrollador.