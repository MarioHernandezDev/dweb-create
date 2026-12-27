# CIBERAN · Guía de revisión de interfaz

> Lista de comprobación para revisar pantallas nuevas o existentes. Complementa el [sistema de diseño «Señal»](01_DESIGN_SYSTEM.md): aquello decide **cómo se ve**; esto comprueba que **funciona bien** (teclado, foco, formularios, movimiento, estados, rendimiento).

**Origen.** Adaptada, parafraseada y traducida de [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) de Vercel (licencia MIT, referencia: commit `434b7f9`). Se han quitado las reglas propias de React/Next y las de estilo de copy de Vercel (Title Case, «&»), que no aplican a CIBERAN. Se usa solo como texto; no se instala ninguna herramienta.

## 1. Teclado y foco
- Todo el flujo se puede hacer solo con teclado, siguiendo los patrones de WAI-ARIA APG.
- Semántica nativa (`button`, `a`, `label`, `table`) antes que ARIA. Navegar siempre con enlaces (`NuxtLink`), nunca con `div` o `button`, para que funcionen Ctrl/Cmd+clic y clic central.
- El foco es visible y no lo tapan cabeceras, pies ni capas fijas. Se usa `:focus-visible`; nunca `outline: none` sin un sustituto igual de visible.
- Los modales y paneles atrapan el foco, lo mueven al abrirse y lo devuelven al cerrarse.
- Hover, activo y foco tienen más contraste que el reposo.
- Los gestos (arrastrar, deslizar) tienen alternativa de clic y de teclado.
- `autofocus` solo en escritorio y con un único campo principal; casi nunca en móvil.

## 2. Nombres accesibles
- Botones de solo icono con `aria-label`; iconos decorativos con `aria-hidden`.
- Todo control tiene `label` (visible o `sr-only`). El placeholder no es una etiqueta.
- Imágenes con `alt` (`alt=""` si son decorativas). Encabezados jerárquicos y enlace «Saltar al contenido».
- Un estado no se comunica solo con color: lleva texto o icono con equivalente textual.
- Actualizaciones asíncronas (avisos, validación) con `aria-live="polite"`.

## 3. Formularios
- Enter envía si hay un solo control; en un `textarea`, Ctrl/Cmd+Enter.
- No bloquear el pegado ni las teclas: aceptar texto libre y validar después.
- El botón de envío no se desactiva de antemano; al enviar muestra spinner conservando su etiqueta, y se evita el doble envío.
- Errores junto al campo; al enviar con error, el foco va al primero.
- `autocomplete`, `name`, `type` e `inputmode` correctos; `spellcheck` desactivado en correos, códigos y usuarios.
- Placeholders con un ejemplo, terminados en «…».
- Aviso antes de salir con cambios sin guardar.
- Casillas y radios sin zonas muertas: etiqueta y control forman una sola área de clic.
- `<select>` nativo con `background-color` y `color` explícitos (modo oscuro de Windows).

## 4. Táctil
- Áreas de clic de al menos 24 px en escritorio y 44 px en móvil; si lo visible es menor, ampliar el área.
- Campos de al menos 16 px en móvil (evita el zoom de iOS). Nunca desactivar el zoom.
- `touch-action: manipulation`; `overscroll-behavior: contain` en modales y paneles.
- Si parece interactivo, debe serlo.

## 5. Movimiento
- Respetar `prefers-reduced-motion`; los bucles decorativos se detienen con él.
- Animar solo `transform` y `opacity`. Nunca `transition: all`: se listan las propiedades.
- Animaciones interrumpibles. Movimiento de más de 5 s con otro contenido lleva pausa.
- Se anima solo si aclara causa y efecto o aporta un deleite deliberado.

## 6. Maquetación
- Alineación deliberada a rejilla o línea base. Revisar en móvil, portátil y pantalla ancha.
- Respetar las zonas seguras (`env(safe-area-inset-*)`). Sin barras de desplazamiento innecesarias.
- Flex y grid en lugar de medir con JavaScript.

## 7. Contenido y estados
- Comillas curvas y «…» (un solo carácter). `text-wrap: balance` o `pretty` en títulos y párrafos.
- `tabular-nums` en cifras comparables; espacio duro en «10 MB».
- Todos los estados diseñados: vacío, escaso, denso, error. Sin callejones sin salida.
- El contenido del usuario soporta texto corto, medio y muy largo (`truncate`, `line-clamp`, `break-words`; hijos flex con `min-w-0`).
- Esqueletos idénticos al contenido final. Ayuda en línea antes que tooltips.
- Fechas, horas, números y monedas con `Intl.*` según el idioma.

## 8. Estado y navegación
- La URL refleja el estado (filtros, pestañas, paginación, paneles abiertos).
- Atrás y Adelante restauran el desplazamiento.
- Acciones destructivas con confirmación o «Deshacer».
- Interfaz optimista, con vuelta atrás o «Deshacer» si falla.
- El spinner aparece tras ~150–300 ms y, si aparece, dura al menos ~300–500 ms.

## 9. Rendimiento
- Imágenes con `width` y `height` explícitos (sin saltos de maquetación); la crítica con `fetchpriority="high"`; el resto en diferido.
- Listas de más de 50 elementos virtualizadas o con `content-visibility: auto`.
- Fuentes críticas con precarga y `font-display: swap`.
- Mutaciones (POST/PATCH/DELETE) por debajo de 500 ms.
- Probar con la CPU y la red limitadas, y sin extensiones.

## 10. Diseño visual fino
- Sombras en capas; bordes semitransparentes junto a sombras.
- Radios anidados (el del hijo no supera al del padre).
- Contraste mínimo: preferir APCA a WCAG 2; gráficos aptos para daltonismo.
- Animar un contenedor, no el texto directamente (evita el borrado del suavizado).

## Cómo se aplica
1. `npm run lint:a11y` y `npm run test:e2e` (axe) detectan una parte automáticamente.
2. El resto se revisa pantalla a pantalla con esta lista. Los hallazgos se anotan por gravedad (crítico, mayor, menor) con archivo y línea.
3. Tras cualquier cambio visual: `npm run test:visual`; si el cambio es intencionado, `npm run test:visual:update`.
