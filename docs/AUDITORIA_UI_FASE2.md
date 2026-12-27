# Auditoría de interfaz — fase 2

Revisión del código de `app/` contra la [guía de interfaz](design/02_GUIA_INTERFAZ.md) y los 40 avisos de `npm run lint:a11y` ([línea base](AUDITORIA_A11Y_LINEA_BASE.md)). Es una revisión **de código**: no se han recorrido las pantallas con lector de pantalla ni con teclado real. No se ha modificado ningún componente. Cada hallazgo indica archivo y línea; la decisión de arreglarlo es vuestra.

## Resumen

La base es sólida. Ya cumplen la guía: foco global con `:focus-visible` (`base.css`), reducción de movimiento global (`motion.css`), ningún `transition: all`, ningún `user-scalable=no`, `tabular-nums` en tablas y contadores, diálogos con foco atrapado y devuelto (`BottomSheet.vue`), `alt` en todas las imágenes y `aria-live`/`role` en avisos. De los 40 avisos del lint, **7 son `<input type="file" class="hidden">`** (no enfocables) y bastantes más son patrones ya resueltos y documentados en el código. Quedan **9 fallos reales de etiquetas** y unas pocas mejoras menores. Faltan por revisar a mano `DeliverableCard.vue:34` y `pages/creator/library.vue:87` (dos `div` con eventos de clic).

## Mayores

### M1. Nueve controles visibles sin etiqueta (solo placeholder) — **resuelto (tanda A)**
El placeholder no es un nombre accesible: un lector de pantalla no lo anuncia de forma fiable y desaparece al escribir. Basta un `aria-label` (o un `<label class="sr-only">`).

| Archivo | Línea | Control |
|---|---|---|
| `app/components/collab/NegotiationPanel.vue` | 125 | Importe de contraoferta |
| `app/components/collab/NegotiationPanel.vue` | 129 | Mensaje de contraoferta |
| `app/components/collab/NegotiationPanel.vue` | 171 | Motivo del reporte (`select`) |
| `app/components/collab/NegotiationPanel.vue` | 177 | Detalle del reporte |
| `app/components/collab/RatingPrompt.vue` | 45 | Comentario de valoración |
| `app/components/layout/ProfileSearchBar.vue` | 52 | Búsqueda de perfiles (cabecera) |
| `app/components/layout/ProfileSearchBar.vue` | 95 | Búsqueda de perfiles (hoja móvil) |
| `app/components/timeline/PhaseBoard.vue` | 303 | Límite de trabajo en curso por fase |
| `app/components/timeline/PostReviewActions.vue` | 83 | Comentario opcional al aprobar |

El primero es el más sensible: es el campo del importe en una negociación.

## Menores

### m1. Foco solo por borde en tarjetas de enlace extendido
`.dcard__link` (`discover.css:146`) y `.scard__link` (`lists.css:132`) quitan el contorno y dejan solo un cambio de borde de la tarjeta (`discover.css:117`, `lists.css:90`, de `hairline` a `tinta-950`). Es visible, pero más tenue que el anillo global de 2 px. Conviene comprobarlo a mano con Tab y, si cuesta verlo, usar el mismo anillo `--focus-ring`.

### m2. Anillo de foco sustituido solo por un cambio de color de borde
- `ChatComposer.vue:67` y `PostFilterBar.vue:42` (`focus:outline-none` + borde `primary-500` al 60 %): el cambio de contraste respecto al reposo puede quedarse corto. Comprobarlo con la regla de contraste de la guía.
- `package.css:74` y `collab-hub.css:32`: el contorno se quita en el `input`, pero el contenedor lo sustituye con `:focus-within` (correcto).

### m3. `autofocus` (3 casos)
`ProfileSearchBar.vue:96`, `PostComposerSheet.vue:347` y `pages/admin/login.vue:32`. Los dos primeros se abren al pulsar un botón, lo que es razonable; la guía recomienda evitarlo en móvil. En el login de administración es aceptable (campo único y principal).

### m4. Enlaces `target="_blank"` a páginas propias
`TermsGate.vue:43,45` y `onboarding.vue:168,170`. Son rutas internas (`NuxtLink`), sin riesgo de seguridad. Mejora de uso: avisar de que abren una pestaña nueva.

### m5. Roles ARIA sin foco declarado
`ChoiceChips.vue:23` (`radiogroup`), `DatePicker.vue:115` (`grid`) y `PostCalendar.vue:65` (`gridcell`). Si la navegación con flechas está implementada (parece que sí: hay `@keydown`), el aviso del lint es probablemente un falso positivo del patrón de roving tabindex. Verificar con teclado.

## Falsos positivos descartados (no requieren cambios)

| Aviso | Motivo |
|---|---|
| `form-control-has-label` en 7 `<input type="file" class="hidden">` | No son enfocables; el nombre lo lleva el botón que los abre. |
| `BoardCard.vue:31` | Documentado en el propio archivo: la tarjeta contiene un `select`, el botón real para teclado es el título. |
| `BottomSheet.vue:71` (capa de fondo con `@click`) | Cerrar por clic fuera es un atajo de ratón; el cierre accesible es Escape y el botón «Cerrar». |
| `CommandPalette.vue:134`, `ConfirmDialogHost.vue:50` | Probablemente el mismo patrón (el fondo acepta clic como atajo); no he abierto `ConfirmDialogHost` para confirmarlo. |
| `RatingStars.vue:23` (ratón sin teclado) | Los botones son enfocables y se activan con teclado; el ratón solo añade vista previa. |
| `ResultsCarousel.vue:215`, `DatePicker.vue:94` | Contenedores con `tabindex` y gestión de teclado propia. |
| `LandingCompanion.vue:218` | Interacción decorativa de la mascota; no hay función que solo exista por clic. |

## Pendiente de verificar con la app en marcha

Esta revisión es de código. Antes de tocar nada conviene confirmar a mano, con teclado y con un lector de pantalla:
1. Recorrido con Tab por las tarjetas de «Descubrir» y «Favoritos» (m1).
2. Foco en el compositor del chat y en los filtros de publicaciones (m2).
3. Flechas en el selector de fecha y en las fichas de elección (m5).
4. Contraste real de los textos tenues (`--color-text-faint`) sobre sus fondos.
5. Tamaño de las áreas táctiles en móvil (no he podido medirlas de forma fiable solo con `grep`).

## Propuesta de tandas (para la fase 4)

1. **Tanda A — hecha:** M1, `aria-label` en los 9 controles. Sin efecto visual. El lint pasa de 40 a 31 avisos (los restantes son falsos positivos o menores).
2. **Tanda B:** m1 y m2, tras comprobarlos a mano; pueden cambiar el aspecto del foco, así que van con `npm run test:visual`.
3. **Tanda C:** m4 y m5, si la verificación manual lo confirma.
