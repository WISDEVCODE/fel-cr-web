# Foundations Desktop — Fundamentos macOS para sistemas web

Verificado contra developer.apple.com/design/human-interface-guidelines (2025–2026). Alcance: escritorio/web. Lo exclusivo de visionOS/Watch/TV queda fuera.

## Tipografía (escala macOS verificada)

| Estilo | pt | Line height | Peso | Peso enfatizado |
|---|---|---|---|---|
| Large Title | 26 | 32 | Regular | Bold |
| Title 1 | 22 | 26 | Regular | Bold |
| Title 2 | 17 | 22 | Regular | Bold |
| Title 3 | 15 | 20 | Regular | Semibold |
| Headline | 13 | 16 | **Bold** | Heavy |
| Body | 13 | 16 | Regular | Semibold |
| Callout | 12 | 15 | Regular | Semibold |
| Subheadline | 11 | 14 | Regular | Semibold |
| Footnote | 10 | 13 | Regular | Semibold |
| Caption 1 | 10 | 13 | Regular | Medium |
| Caption 2 | 10 | 13 | Medium | Semibold |

- **Base de UI: 13 px, mínimo absoluto 10 px** (vs 17/11 en iOS). En web puedes usar base 14 px si el sistema es de mucha lectura; conserva las proporciones.
- Tracking del sistema por tamaño (misma tabla que SF Pro): 10→+0.12, 11→+0.06, 12→0, 13→−0.08, 14→−0.15, 15→−0.23, 17→−0.43, 22→−0.26, 26→+0.08 aprox.
- Evita pesos Light/Thin/Ultralight; jerarquía por peso (Regular↔Semibold↔Bold), tamaño y color.
- Una sola familia; monospace (SF Mono / ui-monospace) para código, IDs y datos tabulares técnicos.
- macOS NO soporta Dynamic Type: en web respeta el zoom del navegador (usa rem o al menos no lo rompas) y ofrece densidad ajustable si el sistema es de uso intensivo.
- Números en tablas: `font-variant-numeric: tabular-nums` SIEMPRE.

## Color

### Paleta del sistema
Misma paleta Apple que mobile (systemBlue #007AFF/#0A84FF, systemRed #FF3B30/#FF453A, systemGreen #34C759/#30D158, etc. — tabla completa en tokens). Labels/fills/separators idénticos (secondaryLabel rgba(60,60,67,.60) light / rgba(235,235,245,.60) dark…).

### Colores dinámicos específicos de escritorio (verificados)
| Concepto macOS | Uso en web | Light aprox. | Dark aprox. |
|---|---|---|---|
| windowBackground | Fondo del "chrome" (barra, sidebar zone) | #ECECEC | #282828 |
| controlBackground | Fondo de áreas de contenido grandes (tablas, listas) | #FFFFFF | #1E1E1E |
| underPageBackground | Fondo detrás del documento | #969696→#F5F5F5 según contexto; usa gray6 | #282828 |
| alternatingContentBackground | Filas alternas de tabla | #FFFFFF / #F4F5F5 | #1E1E1E / #262626 |
| selectedContentBackground | Fila seleccionada (ventana activa) | acento | acento |
| unemphasizedSelectedContentBackground | Fila seleccionada (ventana/panel inactivo) | #DCDCDC | #464646 |
| gridColor | Líneas de grid de tablas | #E6E6E6 | #1A1A1A |
| keyboardFocusIndicator | Anillo de foco | acento 50% | acento 50% |

### Reglas de color desktop
- **Acento configurable**: macOS deja al usuario elegir el acento del sistema y espera que las apps lo respeten. En tu sistema web: define UN acento de marca aplicado vía `--tint` a todo lo interactivo (botón default, selección, links, iconos de sidebar, focus). Si ofreces personalización, que cambie solo esa variable.
- Iconos de sidebar: en color acento por defecto; color fijo distinto SOLO como señal deliberada y escasa (p. ej. favoritos en amarillo).
- Un color = un significado (azul interactivo, rojo destructivo, verde éxito, naranja advertencia); nunca decorar con el color de error.
- Contraste 4.5:1 mínimo; 7:1 para texto pequeño (10–12 px) con colores custom.
- Separadores hairline 1 px (#separator); en tablas usa gridColor.

## Dark Mode desktop

- Respeta el modo del sistema (`prefers-color-scheme`); no agregues toggle propio salvo que tu producto lo exija (y si lo agregas, ofrece "Auto" como default).
- Fondos se desplazan (no invierten): chrome #ECECEC→#282828, contenido #FFF→#1E1E1E; elevación por color (paneles flotantes más claros que el fondo en dark).
- **Ventana/estado inactivo**: en macOS las ventanas inactivas se ven apagadas (sin color en controles, selección gris). En web: cuando un panel pierde el foco (p. ej. lista vs detalle), su selección pasa de acento a `unemphasizedSelectedContentBackground` — señal potente de dónde está el foco de teclado.
- Prueba con "Aumentar contraste"; imágenes con fondo blanco: atenúalas en dark.
- Vibrancy/transparencia del sidebar: en Mac el sidebar deja pasar el fondo del escritorio; en web se aproxima con el material translúcido (ver Materiales) o simplemente con el fondo de chrome sólido — legibilidad primero.

## Materiales y Liquid Glass en escritorio

- Liquid Glass vive en la capa funcional también en macOS: toolbars, sidebars flotando sobre el contenido, que scrollea por debajo con scroll edge effect. El contenido (tablas, tarjetas, documentos) usa fondos sólidos.
- Sidebar translúcido: `backdrop-filter: blur(20px) saturate(180%)` + fondo rgba del chrome al 60–75%; fallback sólido con @supports y prefers-reduced-transparency.
- Reduce fondos y tintes custom en toolbars: deja que el contenido informe el color; el scroll edge effect (fade+blur superior) marca la transición contenido↔chrome.
- Ventanas y paneles flotantes: radio 10–12 px, sombra `0 10px 40px rgba(0,0,0,.2)` (menor en dark, compensa con borde 1 px rgba(255,255,255,.08)).

## Layout de ventana

- Diseña para redimensionable: mínimos razonables (p. ej. 960×600), layout fluido entre 1024 y 1920+, y prueba en mitades/tercios de pantalla (la gente organiza ventanas en tiles).
- Ancho de lectura ≤ ~640–720 px para bloques de texto; las tablas sí pueden usar todo el ancho.
- Aprovecha el ancho para REDUCIR profundidad: sidebar + lista + detalle visibles a la vez > navegación con "atrás".
- Nada crítico en el borde inferior (la gente lo esconde al mover ventanas); barra de estado solo para info menor.
- Densidad: más información que móvil sin apretar — padding de paneles 16–20, gaps 8–12, filas 28–36.
- Progressive disclosure con disclosure triangles (▸/▾) para jerarquías y "Mostrar opciones avanzadas".
- Respeta la zona de la cámara en full screen (usa la API estándar de Fullscreen; no dibujes en los extremos superiores pegados).

## Iconografía

- SF Symbols o set consistente estilo SF (Lucide encaja perfecto con shadcn): un grosor, tamaños 16–20 px en UI densa.
- Icono + tooltip en toolbar (el tooltip es el "label" de escritorio: aparece al hover ~1 s); texto en el botón solo cuando el icono es ambiguo (Editar).
- Mismos símbolos que el sistema para acciones comunes (compartir, borrar, copiar) — reconocimiento inmediato.

## Accesibilidad desktop

- **Teclado completo**: toda la app operable sin mouse — Tab/⇧Tab orden lógico, Enter = default, Esc = cerrar/cancelar, flechas navegan listas/menús, Space marca checkboxes. `:focus-visible` SIEMPRE visible (anillo acento 2 px).
- Atajos ⌘ estándar (tabla en patterns-desktop.md) + roles ARIA correctos (menu, menuitem, grid, dialog, tree).
- Hover nunca es la única vía: lo que aparece al hover (acciones de fila) también accesible por foco/teclado y context menu.
- Zoom del navegador al 200% sin pérdida de función; contraste; no depender solo del color.
- `prefers-reduced-motion` y `prefers-reduced-transparency` respetados.

## Escritura de UI desktop

- Menús y botones: Title Case en inglés / capitalización normal en español; verbo primero ("Guardar", "Exportar como…").
- **Ellipsis (…) cuando la acción requiere más input** antes de ejecutarse ("Renombrar…", "Exportar…"); sin ellipsis si ejecuta directo.
- Los ítems de menú no disponibles se DESHABILITAN, no se ocultan (la gente aprende qué puede hacer la app viendo el menú completo).
- Undo/Redo nombrando la acción: "Deshacer escritura", "Rehacer mover elemento".
- Tooltips: frase corta que explica el control; en atajos, muéstralo ("Guardar ⌘S").
