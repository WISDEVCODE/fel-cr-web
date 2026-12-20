# Components Desktop — Especificaciones por componente (macOS → web)

Valores en px. Colores como tokens (assets/hig-desktop-tokens.css). Todo interactivo: hover, active, focus-visible, disabled (35% o tertiary), par light/dark, operable por teclado.

## Barra superior de app (toolbar unificada)
- Alto 44–52; fondo chrome (o glass sobre contenido que scrollea debajo con scroll edge effect); hairline inferior opcional (aparece al scrollear).
- Zonas verificadas: **leading** (toggle de sidebar, back/forward si hay historial de navegación interna, título del área — <15 caracteres, nunca el nombre de la app); **centro** (acciones comunes; se colapsan a "···" al angostar); **trailing** (acciones que siempre deben verse: búsqueda/⌘K, acción primaria estilo prominente — solo UNA, p. ej. "+ Nuevo" —, notificaciones, avatar).
- Iconos 18–20 px en targets 28–32; tooltip con nombre y atajo; texto solo si el icono es ambiguo. Máx ~3 grupos; separa botones de texto entre sí.
- Overflow automático a "···" al angostar; nunca dos filas de toolbar.

## Sidebar (navegación primaria)
- Ancho 220–280 (mín 180); redimensionable con handle invisible de 4–6 px; colapsable (toggle en toolbar + ⌘⌥S o similar); al angostar la ventana puede auto-colapsar.
- Fondo: chrome translúcido (glass) o sólido windowBackground; el contenido puede extenderse visualmente por debajo (background extension) si usas glass.
- Filas 28–32: icono 16–18 en **color acento** + label 13; seleccionada: fondo acento 12–15% + texto/icono acento (o fondo acento y texto blanco, estilo prominente); hover: fill sutil.
- Grupos con headers 11 px MAYÚSCULAS secundario y **disclosure** (▸/▾) para plegar; máx 2 niveles — si hay más jerarquía, agrégala como lista intermedia en un split view, no como árbol infinito.
- Personalizable cuando aporta: favoritos arrastrables, reordenar, ocultar secciones.
- Color fijo distinto al acento en un icono: solo como señal especial escasa.
- Nada crítico al fondo del sidebar. Badges numéricos discretos a la derecha de la fila.

## Split Views
- Patrones: 2 paneles (sidebar+contenido) o 3 (sidebar+lista+detalle, estilo Mail). Divisores arrastrables (cursor col-resize), mínimos por panel, doble clic en divisor restaura.
- El panel con foco de teclado muestra selección en acento; los demás en gris (unemphasized).
- Inspector: panel derecho 260–320 plegable con propiedades del ítem seleccionado; se abre/cierra desde toolbar y menú Ver.

## Tablas de datos
- El corazón de un sistema web. Alturas: densa 28 / normal 36 / cómoda 44 (ofrece selector de densidad si es de uso intensivo). Texto 13; headers 11–12 Medium secundario.
- **Headers clicables para ordenar** (indicador ▲/▼; clic en la ya ordenada invierte); columnas redimensionables (arrastrando el borde del header) y reordenables; menú contextual del header para mostrar/ocultar columnas.
- **Filas alternadas** (alternatingContentBackground) en tablas anchas para seguir la fila; o líneas de grid horizontales hairline.
- Selección: clic = una; ⌘clic discontinua; ⇧clic rango; ⌘A todas; flechas navegan; la selección persiste con acento (inactivo → gris). Checkbox de selección por fila + header solo si las acciones masivas son centrales.
- Acciones de fila: al hover aparecen iconos a la derecha Y clic derecho abre ContextMenu con lo mismo; doble clic abre el detalle.
- Celdas: truncado con ellipsis + tooltip con el valor completo; números alineados a la derecha con tabular-nums; estados con badge/punto de color + texto.
- Barra de acciones masivas al seleccionar (n seleccionados · acciones · ✕); paginación o virtual scroll para miles de filas; estados vacío/filtrado/error/carga (skeleton de filas).
- Jerarquías (outline view, verificado): filas con disclosure ▸ e indentación; **la jerarquía vive SOLO en la primera columna** (las demás muestran atributos: tamaño, fecha); ⌥-clic en el disclosure expande todos los descendientes; **retén el estado de expansión** entre sesiones; al ordenar por columna, ordena por nivel (padres entre sí, hijos dentro de cada padre); edición inline con un clic en el nombre, doble clic abre; ellipsis al MEDIO para distinguir extremos; con outlines largos, search field en el toolbar.

## Diálogos (Dialog / AlertDialog)
- **Alert de confirmación**: 260–320 ancho, centrado; icono opcional arriba; título 13 Bold; mensaje 11–12 secundario; botones abajo a la derecha: Cancel y a SU derecha el **default** (acento, responde a Enter); destructivo en rojo y NUNCA default; Esc = Cancel. Máx 2–3 botones.
- **Diálogo de tarea**: 420–640; título arriba; contenido con formulario; misma botonera. Un diálogo a la vez; si abre otro, cierra el primero (excepción: un alert puede montarse encima, pero jamás dos alerts).
- El foco entra al diálogo (primer campo o default), queda atrapado, y vuelve al disparador al cerrar.
- Ayuda contextual: botón ? circular abajo-izquierda si existe documentación del diálogo.

## Sheets y Paneles
- **Sheet lateral** (shadcn Sheet, right): tareas ligadas al contexto sin perder la vista (crear/editar registro): 380–480 de ancho, header con título + ✕, contenido scrolleable, footer con Cancel/Guardar; Esc cierra (con confirmación si hay cambios).
- **Panel flotante** (no modal): herramientas persistentes que actúan sobre la vista (buscar y reemplazar, filtros avanzados): Popover anclado o panel arrastrable pequeño; el usuario interactúa con la vista sin cerrarlo.
- Modal solo cuando el foco exclusivo es necesario; en escritorio, prefiere paneles/inspectores no modales.

## Menús y Context Menus
- Panel radio 8–10, sombra flotante, padding vertical 4; ítems 26–30 px: label 13 + atajo a la derecha en secundario + icono 16 opcional a la izquierda; hover/navegación con flechas: fondo acento y texto blanco; separadores hairline entre grupos; destructivo en rojo al final; submenús con ▸ (abren al hover con delay ~200 ms).
- **Labels**: verbo que describe la acción, sin artículos ("Ver ajustes", no "Ver los ajustes"); "…" cuando pedirá más input; ítems no disponibles deshabilitados y visibles (si TODOS los de un menú están deshabilitados, el menú sigue abrible para que la gente aprenda qué contiene).
- **Iconos en ítems**: con propósito y moderación (acciones comunes con el símbolo estándar del sistema, ubicaciones, contenido del usuario); tratamiento uniforme por grupo — todos los ítems del grupo con icono, o ninguno.
- **Organización**: lo importante/frecuente primero (se escanea desde arriba); grupos lógicos con separador, manteniendo juntos los relacionados aunque varíen en importancia (Pegar y Pegar con estilo van juntos); menús largos solo para contenido del usuario (historial, favoritos) — ahí el scroll es aceptable.
- **Submenús**: con moderación, UN nivel, ~5 ítems máx; créalo cuando un término se repite en 2+ ítems ("Ordenar por ▸ Fecha/Nombre/Tamaño"); siempre preferible a indentar ítems; el submenú permanece disponible aunque sus hijos estén deshabilitados.
- **Ítems toggle**: label cambiante que refleja el estado ("Mostrar mapa" ↔ "Ocultar mapa"); agrega verbo si la ambigüedad acción/estado lo pide ("Activar HDR"); checkmarks para atributos en efecto (estilos de texto) + ítem "Normal/Ninguno" para limpiar varios a la vez.
- **Context menu (clic derecho)**: en toda entidad (fila, tarjeta, archivo, texto seleccionado) con sus acciones frecuentes; nunca contenido exclusivo del clic derecho.

## Pop-up vs Pull-down (la distinción macOS)
- **Pop-up (Select)**: elige UN valor de opciones mutuamente excluyentes; el botón muestra la selección actual; da un **default útil** (el más probable, no necesariamente el primero); label introductorio para predecir el contenido; opción "Personalizado…" para casos raros en vez de saturar la UI.
- **Pull-down (DropdownMenu)**: lista de ACCIONES relacionadas con el botón (+ Agregar ▸ tipos; Ordenar ▸ criterios); **mínimo ~3 ítems** para que valga abrirlo (con 1–2, usa botones o switches directos); nunca escondas las acciones primarias de la vista dentro de un "···" — el More es para lo secundario, balanceando espacio vs descubribilidad; acción destructiva en rojo Y con confirmación posterior.

## Combo box
- Campo de texto + botón de lista en un solo control: cuando el usuario puede ELEGIR de valores probables O ESCRIBIR uno propio (lo escrito no se agrega a la lista).
- Default significativo tomado de la lista; label introductorio; ítems de la lista nunca más anchos que el campo (se truncarían ilegibles).
- shadcn: patrón Combobox (Command dentro de Popover) con `creatable` cuando aplique.

## Panels (paneles flotantes) e Inspector
- Panel = ventana auxiliar que flota sobre la principal con controles/info del ítem activo; menos prominente que la ventana principal; título nominal corto ("Inspector", "Fuentes", "Colores") — en menús se referencia como "Mostrar Inspector".
- **Controles de ajuste directo** (sliders, steppers, segmented), no de tipeo/selección compleja: un panel es para ajustar viendo el efecto en vivo.
- El inspector actualiza su contenido al cambiar la selección (si el contenido debe congelarse por ítem, eso es una ventana de Info, no un inspector).
- En web: panel derecho plegable (patrón preferido) o Popover persistente arrastrable; ligado a la vista — se oculta con ella.
- Variante HUD (oscura translúcida) solo para apps de media donde un panel claro taparía contenido visual; pequeña, poco color, mismo estilo dentro y fuera de full screen.

## Controles de formulario (specs macOS → web)
| Control | Spec |
|---|---|
| Botón push | Alto 22 visual (target ≥28), radio 5–6, texto 13; default = acento con texto blanco (responde a Enter); secundario = fondo control con borde hairline; el default es UNO por vista/diálogo |
| Botón de texto/plain | Texto 13 acento, sin fondo; hover: subrayado o fill sutil |
| Checkbox | 14–16, radio 3–4; marcado = acento con ✓ blanca; estado mixto (–) para selecciones parciales; label clicable |
| Radio | 14–16 círculo; grupos verticales, 2–7 opciones visibles |
| Switch | 26×15–38×22; solo para on/off de efecto inmediato (en formularios con Guardar usa checkbox) |
| Select (pop-up) | Alto 22–28, radio 5–6, chevrons ↕ a la derecha; elige UN valor de una lista; menú nativo del sistema de diseño |
| Combo box | Select + campo de texto libre: cuando se puede elegir O escribir (autocompletar con opciones) |
| Segmented | 2–5 segmentos, alto 24–28; para conmutar vistas del mismo contenido |
| Slider | Track 4, thumb 16–20; con marcas si hay pasos; campo numérico al lado para precisión |
| Stepper | Campo numérico + botones ▲▼ 16×22 adosados |
| Text field | Alto 28–32, radio 6, borde hairline (o fondo fill), texto 13; label ARRIBA o a la izquierda alineada; focus ring acento; validación inline |
| Textarea | Auto-crece o redimensionable; mono para código |
| Search field | 28–32, cápsula o radio 6, lupa izquierda, ⓧ al escribir, ⌘F/⌘K según alcance |
| Date picker | Campo con formato local + calendario en popover |
| Barra de progreso | 4–6 de alto, acento sobre fill; spinner 16–20 indeterminado |
| Badge/Tag | Cápsula 18–20 de alto, 11 px, fondo tinte 15% + texto del color |
| Tooltip | Fondo elevated, radio 6, 11–12 px, delay ~700 ms, con atajo si existe |

## Barra de estado
- 24–28 px al pie del panel de contenido; texto 11–12 secundario: conteos ("128 elementos, 3 seleccionados"), estado de sync, espacio. Solo información menor, jamás acciones críticas.

## Notificaciones internas
- Toast (Sonner) abajo-derecha: 3–5 s, título 13 + detalle 12, acción opcional (Deshacer/Ver), apilables, no modales.
- Banner persistente arriba del contenido para estados que requieren atención (sin conexión, pago vencido) con acción; se descarta al resolverse.
- Centro de notificaciones (popover desde campana) si el sistema genera actividad: lista con no-leídas marcadas, agrupadas, con "marcar todas".
