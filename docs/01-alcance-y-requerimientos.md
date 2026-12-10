# Alcance y Requerimientos del Proyecto (BRD / PRD)

- **Proyecto:** Sitio Web Corporativo — AS de Contadores S.C.
- **Versión:** 1.0 (Base para cotización y diseño)
- **Responsable técnico:** Ulises Pérez Álvarez
- **Naturaleza del producto:** Sitio web corporativo de alto nivel (móvil y escritorio) orientado a posicionamiento de marca y captación de leads para diagnóstico contable sin costo.

---

## 1. Objetivo de Negocio

Construir la presencia digital principal de **AS de Contadores S.C.** bajo una estética sobria y de lujo corporativo (*Quiet Luxury*), alineada con su identidad visual y su eslogan *"El AS bajo la manga de tu negocio"*.

El sitio debe convertir visitantes (emprendedores, PyMEs y empresas consolidadas) en solicitudes de **diagnóstico previo sin costo**, comunicando claridad, respaldo tecnológico y solidez fiscal sin recurrir a plantillas genéricas ni exponer tarifas públicas.

---

## 2. Reglas Comerciales Clave

1. **Sin precios públicos:** No se mostrarán montos de planes ni de servicios adicionales. Toda la arquitectura de información dirige al prospecto hacia una cotización personalizada tras el diagnóstico.
2. **Catálogo acotado al documento oficial:** La oferta visible en la Fase 1 se basa estrictamente en los tres pilares (Fiscal, Contable y Nómina), los tres niveles de acompañamiento y los cinco servicios adicionales definidos por el despacho.
3. **Cumplimiento normativo básico (México):** Al recabar datos personales de contacto en un formulario, el sitio incluirá una página dedicada de **Aviso de Privacidad** enlazada desde el formulario y el footer.

---

## 3. Arquitectura de Información (Mapa del Sitio)

### Páginas incluidas
- `/` — **Inicio (Landing principal estructurada por secciones):**
  1. **Hero editorial:** Propuesta de valor, uso protagonista de la identidad de marca y llamado a la acción principal (*Solicitar diagnóstico sin costo*).
  2. **Identidad y enfoque:** Síntesis ejecutiva del objetivo, misión y visión (aliado estratégico + digitalización contable).
  3. **Pilares de servicio:** Desglose estructurado en tres áreas:
     - **Fiscal:** Opinión de cumplimiento, declaraciones mensuales y anual, pagos provisionales, declaraciones complementarias, DIOT y contabilidad electrónica.
     - **Contable:** Contabilidad mensual integral, gestión y corrección de CFDI, conciliación CFDI, reporte mensual, sesión de seguimiento y atención a sucursales.
     - **Nómina:** Cálculo semanal/quincenal/mensual, cuotas obrero-patronales, altas/bajas/modificaciones ante el IDSE e impuesto sobre nóminas.
  4. **Esquemas por etapa de negocio (sin montos):** Comparativa clara del alcance de **Emprendimiento**, **Crecimiento Controlado** *(destacado)* y **Dirección Financiera**, mostrando capacidades operativas (cuentas bancarias, volumen de CFDI, tiempos de respuesta, sucursales y empleados incluidos) con CTA directo a cotizar cada nivel.
  5. **Servicios adicionales a la carta (sin montos):** Nómina adicional por bloques de hasta 10 empleados, declaración complementaria, revisión y corrección de CFDI, asesoría fiscal personalizada (1 hora, videollamada o presencial con minuta escrita) y regularización fiscal (hasta 5 años atrás).
  6. **Proceso de trabajo ("Cómo empezar"):** Flujo en 3 pasos (*1. Contáctanos → 2. Elige tu plan → 3. Nosotros nos encargamos*).
  7. **Asistente interactivo de diagnóstico / Contacto:** Formulario guiado que pre-califica al prospecto (etapa de negocio, esquema o servicio de interés, datos de contacto) y envía la solicitud estructurada al despacho.
  8. **Footer institucional:** Datos de contacto, navegación y enlace al Aviso de Privacidad.
- `/aviso-de-privacidad` — Página legal estática con la plantilla de Aviso de Privacidad llenada con los datos proporcionados por el cliente.
- `/404` — Página de error personalizada acorde a la identidad visual.

---

## 4. Qué SÍ incluye el proyecto (Base de Cotización)

- Diseño UI/UX a la medida (móvil y escritorio) derivado de la paleta y tipografía del logotipo.
- Preparación y optimización de activos visuales (limpieza/tratamiento del logotipo para fondos claros y oscuros, generación de favicons y meta imágenes Open Graph).
- Desarrollo frontend optimizado en Astro + Tailwind CSS + componentes interactivos en React.
- Formulario de diagnóstico con validación estricta, protección anti-spam (Cloudflare Turnstile) y envío automático de notificaciones por correo (Resend).
- Enlace opcional y configurable a WhatsApp Business (activable sin cambios de código).
- SEO técnico base (etiquetas semánticas, metadatos, sitemap, `robots.txt`, JSON-LD de `AccountingService`).
- Hardening de seguridad (cabeceras HTTP, sanitización, cero secretos expuestos).
- Despliegue en producción (Vercel) y vinculación DNS al dominio del cliente.
- Pruebas automatizadas de visualización y flujo en móvil y escritorio (Playwright).
- Documentación de entrega y operación básica.

---

## 5. Qué NO incluye (Fuera de Alcance / Cotización Aparte)

- **Compra/renovación de dominio:** Se cotiza y factura por separado a nombre del cliente (recomendación: Cloudflare Registrar).
- **Cuentas de correo corporativo:** Configuración de buzones tipo `contacto@tudominio.com` (Google Workspace, Zoho Mail o Microsoft 365) se cotiza como servicio adicional.
- **Gestor de contenidos (CMS) o Blog fiscal:** El sitio es estático de alto rendimiento; un panel autoadministrable se cotiza como Fase 2.
- **Portal de clientes, pasarela de pagos o facturación en línea.**
- **Sesión fotográfica profesional o rediseño integral de logotipo** (más allá de su adaptación técnica para web).
- **Mantenimiento evolutivo mensual** posterior al periodo de garantía de entrega.

---

## 6. Dependencias del Cliente (Bloqueadores antes de Producción)

- [ ] Definición y adquisición del dominio final (reemplazo de `@as.com`).
- [ ] Correos electrónicos reales donde llegarán las solicitudes de diagnóstico.
- [ ] Confirmación de si desean botón/enlace discreto a WhatsApp y en cuál número (`55` o `56`).
- [ ] Archivo original del logotipo en vector (`.svg`, `.ai`, `.pdf`) si existe; de lo contrario, se trabajará la vectorización/limpieza a partir del `.jpeg`.
- [ ] Datos legales para el Aviso de Privacidad (razón social completa, domicilio o ciudad de operación y correo de atención de privacidad).