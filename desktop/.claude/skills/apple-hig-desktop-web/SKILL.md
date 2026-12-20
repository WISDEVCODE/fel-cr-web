---
name: apple-hig-desktop-web
description: Diseña o implementa sistemas web desktop con patrones de Apple HIG y componentes shadcn/ui. Úsala cuando el proyecto declare HIG desktop como estándar, el usuario pida una experiencia estilo macOS, o la tarea trate chrome desktop, sidebars, toolbars, tablas densas, menús o teclado. Para cambios cosméticos localizados usa el fast path y no amplíes la funcionalidad; no la uses para interfaces mobile ni como auditoría global implícita.
---

# Apple HIG macOS → Sistema Web Desktop (con shadcn/ui)

Esta skill convierte las Human Interface Guidelines de macOS (verificadas contra developer.apple.com, incluyendo Liquid Glass 2025-2026) en un sistema de diseño accionable para **sistemas web de escritorio**, mapeado a **shadcn/ui**. Es la hermana de `apple-hig-pwa-design` (mobile): si el pedido es una PWA/app móvil, usa aquella; si es un sistema web que se usa con teclado y mouse en pantalla grande, usa esta.

**Qué distingue una experiencia de escritorio tipo Mac (principios verificados):**
1. **Amplitud** — pantallas grandes: más contenido, menos niveles anidados, menos modalidad. Muestra en paneles paralelos (sidebar → lista → detalle) lo que en móvil serían 3 pantallas.
2. **Densidad cómoda** — más información por pantalla que en móvil, sin apretar: el usuario está a 30–90 cm, con puntero de precisión.
3. **Ventanas flexibles** — el usuario redimensiona, oculta, muestra y organiza; el layout se adapta fluido y recuerda su estado.
4. **Comandos accesibles** — todo lo que la app hace se puede encontrar en menús y ejecutar con teclado. Atajos = ciudadanos de primera clase.
5. **Precisión** — hover states, selección múltiple, edición pixel-perfect, context menus con clic derecho.
6. **Personalización** — toolbars configurables, sidebars con favoritos, densidades ajustables.

## Elegir el modo más pequeño

## Contrato de cobertura de controles

Antes de modificar una superficie interactiva, cierra su alcance real: incluye
el archivo solicitado y los componentes locales que esa superficie renderiza.
No inspecciones rutas hermanas ni conviertas un cambio localizado en auditoría.

Haz un inventario breve de los controles presentes o que vas a introducir
(campos, fechas, selectores, botones, menús, tablas y diálogos). Para cada tipo
de control consulta su implementación compartida existente y la fila pertinente
de `references/shadcn-mapping.md`; lee otra referencia solo si esa fila no
resuelve la decisión. Ningún control inventariado puede quedar sin veredicto:
reutilizar, reemplazar o excepción justificada.

En Fast path el inventario puede permanecer como una lista de trabajo interna.
En Feature path o Audit path muéstralo como tabla cuando haya más de un tipo de
control. En Audit path presenta primero la cobertura y después los hallazgos:

| Control | Implementación encontrada | Referencia | Veredicto |
|---|---|---|---|
| Fecha | Input nativo | Calendar + Popover | Reemplazar |

Las políticas mecánicas del repositorio prevalecen sobre la memoria de la
sesión. Si existe un verificador de UI, ejecútalo junto con las pruebas
dirigidas y no declares terminado el trabajo mientras falle.

### Fast path — cambio localizado

Úsalo cuando el resultado esté claro, afecte una superficie y normalmente no
supere tres archivos. Ejemplos: spacing, jerarquía tipográfica, copy, estados de
un botón o ajustes de un modal existente.

1. Cierra el alcance e inventaría los controles afectados con el contrato de
   cobertura anterior.
2. Lee el objetivo y el mínimo contexto visual existente (`DESIGN.md`, tokens o
   un componente representativo). No rediseñes el producto.
3. Consulta como máximo una referencia adicional solo si la decisión no está resuelta en
   esta guía o en el código.
4. Modifica únicamente la superficie solicitada. No agregues shortcuts,
   context menus, selección múltiple, autosave, undo, dark mode, responsive o
   nuevos estados si no son parte del pedido.
5. Verifica los estados directamente afectados y ejecuta pruebas dirigidas y
   el verificador de política UI del repositorio, si existe.
   No hagas una auditoría completa ni uses subagentes por defecto.

### Feature path — pantalla o flujo

Úsalo para una pantalla nueva, un flujo nuevo o varios componentes coordinados.

1. Define estructura, tarea principal, estados necesarios y restricciones del
   diseño vigente.
2. Construye la tabla de cobertura de controles y lee únicamente las
   referencias que correspondan a esos patrones.
3. Produce código o especificación dentro del alcance. HIG orienta la ergonomía;
   no sustituye la identidad definida en `DESIGN.md`.
4. Revisa una vez todos los renglones de la tabla y ejecuta una verificación
   final proporcional al cambio, incluido el verificador de política UI.

### Audit path — revisión explícita

Úsalo solo cuando el usuario pida auditar, revisar conformidad HIG o evaluar una
superficie completa. Define el alcance por archivos y sus imports locales,
publica la tabla de cobertura antes de los hallazgos, aplica el checklist
relevante y no implementes hallazgos fuera del alcance sin autorización.

### Design system / setup shadcn

Entrega `assets/hig-desktop-tokens.css`, el mapeo de
`references/shadcn-mapping.md` y un inventario de componentes. Este modo es una
decisión de sistema, no parte de un ajuste visual localizado.

## Estructura de la app (el "chrome")
Estructura canónica de un sistema web estilo macOS, de fuera hacia dentro:
1. **Barra superior de app** (≈ menu bar + toolbar fusionados en web, alto 44–52): identidad/nombre del área a la izquierda, acciones sobre el contenido actual, búsqueda/⌘K y perfil a la derecha.
2. **Sidebar** (navegación primaria, 220–280 px): áreas top-level, grupos con disclosure, colapsable.
3. **Área de contenido**: lista/tabla o split view (lista → detalle) o vista de documento.
4. **Inspector opcional** (panel derecho, 260–320 px): propiedades del ítem seleccionado.
5. **Barra de estado opcional** (abajo, 28 px): conteos, estado de sync — nunca información crítica (regla HIG: la gente esconde el borde inferior).
Lee `references/patterns-desktop.md` § Ventanas y § Menu bar solo cuando la tarea
realmente cambie el chrome o la navegación global.

## Referencias por necesidad

Lee solo el archivo relevante antes de decidir algo que dependa de él:
- `references/foundations-desktop.md` — tipografía macOS completa (escala 13 pt verificada), colores dinámicos de macOS + acento, dark mode desktop (desktop tinting, ventanas inactivas), materiales/Liquid Glass en escritorio, layout de ventana, accesibilidad desktop.
- `references/patterns-desktop.md` — menu bar→web, ventanas y estados, multiventana/multitarea, gestión de archivos (abrir/guardar/autosave), full screen, drag and drop, undo/redo, búsqueda y ⌘K, settings, teclado-primero (tabla de atajos estándar), feedback/loading desktop.
- `references/components-desktop.md` — specs: toolbar, sidebar, split views, tablas de datos (columnas ordenables, filas alternadas, selección múltiple), diálogos/sheets/paneles/popovers, menús y context menus, controles (botones push, checkbox, radio, pop-up/select, combo box, segmented, switch, slider, campos), inspector, estados de ventana.
- `references/shadcn-mapping.md` — mapeo HIG→shadcn componente por componente con las clases/props exactas para lograr el look Mac, y los overrides de variables CSS de shadcn.

## Entregables posibles
**A) Spec de diseño**: estructura del módulo con cada elemento: componente HIG + componente shadcn equivalente, tamaño (px), tipografía, color (token light/dark), comportamiento (hover, selección, teclado).
**B) Código**: React + shadcn/ui + Tailwind usando los tokens de `assets/hig-desktop-tokens.css` (que sobreescribe las variables de shadcn con la paleta Apple). Sigue las recetas del mapeo.
**C) Checklist de conformidad** para tickets.

## Checklist para Audit path

En Fast y Feature path revisa únicamente los ítems afectados. El checklist
completo pertenece al Audit path:
- [ ] Todo operable con teclado: Tab con orden lógico, Enter activa el default, Esc cierra, atajos ⌘ en acciones frecuentes, focus ring visible
- [ ] Hover states en todo lo interactivo (`@media (hover: hover)`); cursor correcto (pointer solo en links/botones)
- [ ] Context menu (clic derecho) en ítems de listas/tablas, con las mismas acciones disponibles también en UI visible
- [ ] Tabla/lista: ordenamiento por columna, selección (single/multi con ⌘ y ⇧), filas ≥ 28 px densa / 36–40 cómoda
- [ ] Un solo botón default (azul/acento) por diálogo; destructivo nunca es el default; Cancel a la izquierda del default
- [ ] Sidebar colapsable; contenido con estados vacío/carga/error definidos
- [ ] Dark mode completo (par de colores en cada spec) y ventana/estado inactivo diferenciados
- [ ] Trabajo autosalvado (o indicador claro de cambios sin guardar + confirmación al cerrar)
- [ ] Undo (⌘Z) para acciones destructivas frecuentes en vez de confirmar todo
- [ ] Texto mínimo 10 px; cuerpo UI 13 px; contraste 4.5:1 (7:1 texto pequeño custom)
- [ ] Nada crítico anclado al borde inferior de la "ventana"/viewport

## Referencia rápida (valores desktop más usados)

### Tipografía macOS (SF Pro — escala de escritorio, verificada)
| Estilo | pt | Line height | Peso | Uso web |
|---|---|---|---|---|
| Large Title | 26 | 32 | Regular | Título de página/dashboard |
| Title 1 | 22 | 26 | Regular | Secciones grandes |
| Title 2 | 17 | 22 | Regular | Encabezados de panel |
| Title 3 | 15 | 20 | Regular | Sub-encabezados |
| Headline | 13 | 16 | **Bold** | Título de fila/tarjeta |
| **Body** | **13** | **16** | Regular | **Texto base de toda la UI** |
| Callout | 12 | 15 | Regular | Texto secundario |
| Subheadline | 11 | 14 | Regular | Metadata |
| Footnote | 10 | 13 | Regular | Notas al pie, status bar |
| Caption 1 | 10 | 13 | Regular | Captions |
| Caption 2 | 10 | 13 | Medium | Labels mínimos |

Base UI: **13 px** (default macOS), mínimo 10 px. Para sistemas con mucha lectura puedes subir la base a 14 px manteniendo proporciones. Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif`.

### Métricas de chrome desktop
| Elemento | Valor |
|---|---|
| Menu bar macOS (referencia) | 24 px de alto |
| Barra superior de app web | 44–52 px |
| Toolbar | 44–52 px; iconos 18–20 px en targets de 28–32 px |
| Sidebar | 220–280 px (mín 180, máx 320); filas 28–32 px; iconos 16–18 px en color acento |
| Fila de tabla/lista | densa 28 px · normal 36 px · cómoda 44 px |
| Inspector | 260–320 px |
| Barra de estado | 24–28 px, texto 11–12 px secundario |
| Diálogo (alert) | 260–420 px ancho; botones 20–28 px de alto |
| Botón push | alto 20–22 px visual (target 28+), radio 5–6 px, texto 13 px |
| Controles (checkbox/radio) | 14–16 px |
| Target mínimo con puntero | 28×28 px (44 sigue siendo ideal para híbridos touch) |
| Espaciado base | 8 px (4 px fino); padding de paneles 16–20 px |

### Colores clave (light / dark) — misma paleta del sistema Apple
Acento por defecto systemBlue #007AFF / #0A84FF (el usuario Mac puede preferir su acento: hazlo tematizable). Ventana: #ECECEC / #282828 aprox. Contenido: #FFFFFF / #1E1E1E. Labels y semánticos: idénticos a la tabla de `apple-hig-pwa-design` (label, secondaryLabel rgba(60,60,67,.6), separator, fills). Paleta completa + tokens shadcn en `assets/hig-desktop-tokens.css`.

### Mapeo shadcn esencial (detalle completo en references/shadcn-mapping.md)
| Necesidad HIG | Componente shadcn |
|---|---|
| Menu bar / menús de comandos | Menubar, DropdownMenu |
| Búsqueda global + comandos | **Command (⌘K)** |
| Sidebar | Sidebar (bloque oficial) |
| Split view / paneles | Resizable + ScrollArea |
| Tabla de datos | Table / DataTable (TanStack) |
| Diálogo modal | Dialog · AlertDialog (confirmaciones) |
| Panel lateral deslizante | Sheet |
| Popover / inspector flotante | Popover · HoverCard |
| Context menu (clic derecho) | ContextMenu |
| Controles | Checkbox, RadioGroup, Switch, Select, Combobox, Slider, Input, Textarea |
| Segmented | Tabs (variante) o ToggleGroup |
| Toast no intrusivo | Sonner |
| Tooltip (títulos de toolbar) | Tooltip |

## Reglas de oro al responder
- Respeta el alcance. Una recomendación HIG no autoriza agregar una capacidad que el usuario no pidió.
- Nunca inventes valores: si la decisión necesita precisión y no está aquí, lee una sola referencia relevante. Especifica px exactos, tokens con par light/dark y el componente shadcn cuando formen parte del pedido.
- Desktop ≠ móvil estirado: aprovecha el ancho con split views e inspectores en vez de navegar; reduce modales a lo mínimo.
- En diseños nuevos, todo comando importante debe ser descubrible y accesible por teclado. En refinamientos localizados, no construyas menús o shortcuts nuevos salvo que el pedido los incluya.
- Componentes estándar shadcn primero, tematizados con los tokens; custom solo si nada lo resuelve.
- Responde en el idioma del usuario (español por defecto), términos técnicos en inglés.
