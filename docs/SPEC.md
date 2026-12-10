# SPEC — Sitio Web Corporativo AS de Contadores S.C.

## 1. Identidad y Posicionamiento
- **Marca:** AS de Contadores S.C.
- **Subtítulo del emblema:** CONTABILIDAD · CONSULTORÍA · FINANZAS
- **Eslogan:** "El AS bajo la manga de tu negocio"
- **Estética:** *Quiet Luxury* financiero / firma privada. Sobria, editorial, tecnológica y de alta confianza.
- **Anti-patrones prohibidos:**
  - NO mostrar precios, montos, tarifas ni descuentos numéricos en ninguna parte del sitio.
  - NO usar fotografías genéricas de stock (calculadoras, billetes, personas sonriendo frente a laptops).
  - NO usar gradientes morados/neón ni estética genérica de plantilla SaaS/IA.
  - NO usar botón flotante verde brillante de WhatsApp.

---

## 2. Sistema de Diseño (Tokens)

### Paleta de colores (derivada del emblema)
- `--color-ivory`: `#F7F5F0` (Fondo principal editorial)
- `--color-surface`: `#FFFFFF` (Tarjetas elevadas sutiles)
- `--color-navy`: `#0E1E36` (Texto principal, encabezados y bloques de autoridad)
- `--color-navy-deep`: `#081222` (Footer y acentos oscuros)
- `--color-forest`: `#162A22` (Sección destacada / contraste de lujo, eco de los laureles)
- `--color-olive`: `#465339` (Acento orgánico sutil)
- `--color-gold`: `#9E7E43` (Líneas finas, detalles, etiquetas premium, iconos)
- `--color-gold-light`: `#C5A76A` (Acento dorado sobre fondos oscuros)
- `--color-muted`: `#525E6E` (Texto secundario con contraste WCAG AA)
- `--color-border`: `#E2DDD2` (Divisores arquitectónicos de 1px)

### Tipografía
- **Display / Títulos:** `Cormorant Garamond` (pesos 500, 600, 700 + cursiva para énfasis editorial).
- **Cuerpo / UI:** `Plus Jakarta Sans` (pesos 400, 500, 600).
- **Cargas:** Fuentes optimizadas localmente (`@fontsource/cormorant-garamond` y `@fontsource/plus-jakarta-sans`) para cero dependencia externa de Google Fonts y máximo rendimiento.

### Lenguaje visual y movimiento
- Retícula limpia con amplio espacio en blanco y divisores finos de `1px` en `--color-border` o `--color-gold`.
- Animaciones discretas al hacer scroll (revelado vertical suave de 12–16px, duración `500–700ms`, `prefers-reduced-motion` respetado obligatoriamente).
- Cero scroll-jacking, cero animaciones pesadas que degraden fluidez en móvil.

---

## 3. Arquitectura de Secciones (`/`)

1. **Header Sticky Minimalista**
   - Izquierda: Emblema / marca `AS de Contadores` (compacto en scroll).
   - Centro (escritorio): Enlaces suaves a *Nosotros*, *Servicios*, *Esquemas*, *Proceso*.
   - Derecha: CTA único sobrio: **"Diagnóstico sin costo"** (scroll suave al asistente de diagnóstico).
   - Móvil: Menú drawer elegante de pantalla completa con teléfonos clicables y CTA principal.

2. **Hero Editorial (Above the Fold impecable en móvil y escritorio)**
   - Eyebrow en dorado con tracking amplio: `CONTABILIDAD · CONSULTORÍA · FINANZAS`
   - Titular H1 con presencia serif: *"Soluciones contables estratégicas para el crecimiento de tu negocio."*
   - Subtítulo breve: Integración de tecnología de vanguardia y asesoría fiscal personalizada para emprendedores, PyMEs y empresas consolidadas.
   - Eslogan integrado con elegancia tipográfica: *"El AS bajo la manga de tu negocio"*.
   - CTAs: Primario (**Solicitar diagnóstico sin costo**) + Secundario (**Explorar esquemas**).
   - Elemento visual derecho (escritorio) / superior o integrado (móvil): Composición arquitectónica con el emblema oficial de **AS de Contadores** sobre marco fino en latón + 3 indicadores de valor sobrios (sin inventar cifras falsas: ej. *Enfoque Tecnológico*, *Atención Personalizada*, *Cobertura Integral Fiscal, Contable y Nómina*).

3. **Identidad y Enfoque (Nosotros — Fondo oscuro `--color-navy`)**
   - Bloque editorial asimétrico presentando Objetivo, Misión y Visión sintetizados con claridad ejecutiva.
   - Sin paredes de texto; lectura escaneable en móvil.

4. **Pilares de Servicio (3 áreas del documento oficial)**
   - Navegación limpia (tabs interactivos en móvil/escritorio o layout editorial en 3 columnas numeradas `01 / 02 / 03`):
     - **01. Fiscal:** Opinión de cumplimiento, declaraciones mensuales y anual, pagos provisionales, declaraciones complementarias, DIOT y contabilidad electrónica.
     - **02. Contable:** Contabilidad mensual integral, gestión y corrección de CFDI, conciliación CFDI, reporte mensual, sesión de seguimiento y cobertura para sucursales.
     - **03. Nómina:** Cálculo de nómina semanal/quincenal/mensual, cuotas obrero-patronales, altas/bajas/modificaciones ante el IDSE y presentación del impuesto sobre nóminas.

5. **Esquemas por Etapa de Negocio (SIN PRECIOS)**
   - Tres tarjetas comparativas de alto contraste, con **Crecimiento Controlado** destacado como *Recomendado* (fondo `--color-forest` con detalles `--color-gold-light`):
     - **Emprendimiento:** Para negocios que inician y necesitan sus declaraciones al día. Hasta 2 cuentas bancarias, hasta 35 CFDI emitidos/mes, base fiscal completa (opinión de cumplimiento, declaraciones mensuales, declaración anual, pagos provisionales).
     - **Crecimiento Controlado *(Recomendado)*:** Para empresas en crecimiento que requieren control contable completo. Hasta 3 cuentas bancarias, hasta 70 CFDI/mes, atención en 24 h hábiles, suma contabilidad mensual integral, DIOT y contabilidad electrónica, declaraciones complementarias, corrección de CFDI, reporte mensual y sesión de seguimiento.
     - **Dirección Financiera:** Para empresas consolidadas con nómina y sucursales. Hasta 10 cuentas bancarias, 71+ CFDI/mes, atención el mismo día hábil, hasta 3 sucursales incluidas, conciliación CFDI, asesoría adicional y nómina incluida hasta 10 empleados.
   - Cada tarjeta incluye botón **"Cotizar este esquema"** que pre-selecciona ese nivel automáticamente en el formulario de diagnóstico y hace scroll suave hacia él.
   - Nota discreta al pie: *Cada propuesta se personaliza tras un diagnóstico previo sin costo. Existen esquemas preferenciales por contratación trimestral o anual.*

6. **Servicios Adicionales a la Carta (SIN PRECIOS)**
   - Lista editorial limpia (estilo índice de firma boutique, con línea divisoria fina y descripción de alcance exacto):
     - **Nómina adicional:** Esquema escalable por bloques de hasta 10 empleados (sin cobrar por persona individual).
     - **Declaración complementaria:** Revisión del periodo, corrección, presentación ante el SAT y entrega del acuse.
     - **Revisión y corrección de CFDI:** Revisión, corrección, cancelación y sustitución con reporte de lo corregido.
     - **Asesoría fiscal personalizada:** Sesión de 1 hora (videollamada o presencial) con minuta escrita de acuerdos.
     - **Regularización fiscal:** Puesta al día de hasta 5 años atrás (hasta 65 declaraciones: 60 mensuales + 5 anuales). *Aclaración: impuestos, actualizaciones, recargos y multas se cubren directo al SAT.*

7. **Proceso de Trabajo ("Cómo empezar")**
   - Flujo visual de 3 pasos horizontales (escritorio) / verticales con línea guía dorada (móvil):
     1. **Contáctanos:** Cuéntanos en qué etapa está tu negocio.
     2. **Elige tu esquema:** Te ayudamos a definir exactamente lo que necesitas, sin pagar de más.
     3. **Nosotros nos encargamos:** Dejamos tu contabilidad al día y te mantenemos informado cada mes.

8. **Asistente Interactivo de Diagnóstico y Contacto (Isla React)**
   - Columna izquierda: Invitación a *"Agenda una primera conversación sin compromiso"*, teléfonos clicables `(55) 2701-1404` y `(56) 1549-2707`, correo (desde `src/data/site.ts`), y botón discreto de WhatsApp **solo si** `siteConfig.whatsapp.enabled === true`.
   - Columna derecha: Formulario guiado elegante:
     - Nombre completo (requerido)
     - Empresa o giro (opcional)
     - Correo electrónico (requerido)
     - Teléfono / WhatsApp (requerido)
     - Etapa / Esquema de interés (selector sincronizado con botones de las tarjetas: *Emprendimiento*, *Crecimiento Controlado*, *Dirección Financiera*, *Servicio adicional*, *Aún no lo sé / Necesito orientación*)
     - Mensaje breve (opcional, máx. 1000 caracteres)
     - Checkbox de aceptación del **Aviso de Privacidad** (requerido)
     - Widget **Cloudflare Turnstile** (tema claro/auto) + campo honeypot oculto
     - Estados claros: enviando, éxito confirmado y manejo elegante de errores.

9. **Footer Institucional (`--color-navy-deep`)**
   - Emblema/marca, eslogan, navegación rápida, teléfonos, enlace a `/aviso-de-privacidad` y copyright dinámico de AS de Contadores S.C.

---

## 4. Páginas Secundarias
- `/aviso-de-privacidad`: Estructura legal mexicana clara (identidad del responsable con marcadores `TODO` visibles solo en configuración hasta recibir datos finales del cliente, finalidades del tratamiento, derechos ARCO y contacto).
- `/404`: Página de error elegante con botón de regreso al inicio.

---

## 5. Criterios de Aceptación (Verificación con Playwright)
- [ ] Cero scroll horizontal en `375x812` (móvil), `768x1024` (tablet) y `1440x900` (escritorio).
- [ ] Cero menciones de precios o símbolos `$` en el DOM renderizado.
- [ ] Clic en "Cotizar este esquema" en cualquiera de las 3 tarjetas pre-selecciona la opción en el formulario y lleva el foco a la sección de diagnóstico.
- [ ] Validación del formulario bloquea envío sin datos requeridos o sin aceptar Aviso de Privacidad.
- [ ] `POST /api/contact` rechaza payloads malformados con `400` y honeypot lleno de forma silenciosa.
- [ ] `npm run build` compila limpio sin errores ni warnings de TypeScript.
- [ ] Contraste de texto cumple WCAG AA en fondos marfil, azul marino y verde bosque.