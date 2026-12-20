# Patterns Desktop — Patrones macOS adaptados a sistemas web

Contenido: [Menu bar → web](#menu-bar--web) · [Atajos de teclado](#atajos-de-teclado-estándar) · [Ventanas y multitarea](#ventanas-y-multitarea) · [Gestión de archivos](#gestión-de-archivos) · [Full screen](#full-screen) · [Drag and drop](#drag-and-drop) · [Undo y Redo](#undo-y-redo) · [Búsqueda y ⌘K](#búsqueda-y-k) · [Settings](#settings) · [Feedback y Loading](#feedback-y-loading) · [Onboarding/Launching](#launching-y-onboarding) · [Dock menus → web](#dock-menus--web)

---

## Menu bar → web

En macOS, el menu bar enseña TODO lo que la app puede hacer: menús siempre con los mismos ítems (deshabilitados cuando no aplican, nunca ocultos), orden fijo, atajos visibles. En un sistema web se traduce así:

**Traducción del patrón:**
- Apps tipo documento/edición (editores, diseñadores, hojas): un **Menubar real** (shadcn `Menubar`) bajo la barra superior con Archivo · Editar · Ver · [menús propios] · Ayuda.
- Sistemas de gestión (dashboards, CRM, admin): no necesitas menubar visible; su función la cumplen (a) la **Command Palette ⌘K** con TODOS los comandos buscables, (b) menús "···" contextuales, y (c) el menú de usuario/app arriba a la derecha.

**Estructura estándar de menús (verificada) si usas Menubar:**
- **Archivo**: Nuevo [tipo] ⌘N · Abrir ⌘O · Abiertos recientes ▸ (nombres reconocibles, no rutas; más reciente primero; con "Limpiar menú") · Cerrar ⌘W · Guardar ⌘S (con autosave, muestra estado) · Duplicar (preferido sobre "Guardar como": clarifica la relación entre archivos) · Renombrar… · Mover a… · Exportar como… · Imprimir ⌘P.
- **Editar**: Deshacer ⌘Z (nombrando la acción) · Rehacer ⇧⌘Z · Cortar ⌘X · Copiar ⌘C · Pegar ⌘V · Pegar con el mismo estilo ⌥⇧⌘V · Eliminar (así, no "Borrar"/"Quitar") · Seleccionar todo ⌘A · Buscar ▸ (⌘F, Buscar y reemplazar, Siguiente ⌘G).
- **Ver**: Mostrar/Ocultar sidebar · Mostrar/Ocultar [paneles] (el título refleja el estado actual) · Densidad · Entrar en pantalla completa. El menú Ver personaliza la apariencia; NO navega entre ventanas.
- **Menús propios**: entre Ver y Ayuda, ordenados de lo más general a lo más específico, reflejando la jerarquía del dominio (Buzones → Mensajes → Formato, estilo Mail).
- **Ayuda**: campo de búsqueda de ayuda + documentación + "Enviar feedback". Pocos ítems.

**Reglas de menús:**
- Ítems no disponibles → deshabilitados (nunca ocultos): el menú es el mapa de capacidades de la app.
- Títulos de menú de una palabra; ítems con verbo; "…" cuando pedirá más input.
- Mismos iconos del sistema para acciones comunes; atajo visible alineado a la derecha del ítem.
- Todo comando del toolbar existe también en un menú (el toolbar es configurable/ocultable; el menú es la fuente de verdad).

## Atajos de teclado estándar

Implementa los que apliquen; muéstralos en menús y tooltips. (⌘ = Ctrl en Windows/Linux: detecta plataforma y muestra el símbolo correcto.)

| Atajo | Acción |
|---|---|
| ⌘N | Nuevo |
| ⌘O | Abrir |
| ⌘S | Guardar |
| ⌘W | Cerrar ventana/pestaña/panel |
| ⌘P | Imprimir/PDF |
| ⌘Z / ⇧⌘Z | Deshacer / Rehacer |
| ⌘X ⌘C ⌘V | Cortar Copiar Pegar |
| ⌘A | Seleccionar todo |
| ⌘F | Buscar en la vista |
| ⌘K | Command palette (convención web) |
| ⌘, | Ajustes |
| ⌘Enter | Enviar/confirmar en formularios largos |
| Esc | Cancelar/cerrar |
| Enter | Acción default del diálogo |
| Space | Marcar checkbox / Quick Look preview |
| Flechas | Navegar listas/tablas/menús |
| ⌘clic / ⇧clic | Selección múltiple discontinua / por rango |
| ⌘1…9 | Ir a sección 1…9 del sidebar |

- No redefinas atajos del sistema/navegador (⌘T, ⌘L, ⌘Q).
- Ítems dinámicos con ⌥ (Cerrar→Cerrar todo) son un plus, nunca la única vía.

## Ventanas y multitarea

- En web "la ventana" es la del navegador + tus paneles internos. Principios verificados que aplican:
  - **Adaptación fluida**: el layout funciona de 1024 px a ultrawide; al angostar, difiere el colapso lo más posible (primero se ocultan inspectores/columnas terciarias, después el sidebar se vuelve overlay) para que la UI se sienta estable.
  - **Abrir en ventana nueva con intención**: útil para comparar o preservar contexto (componer mensaje, detalle en paralelo); nunca como comportamiento default indiscriminado. Ofrécelo vía context menu ("Abrir en pestaña/ventana nueva") con soporte real de ⌘clic y target correcto.
  - **Estados de foco**: el panel activo muestra selección en acento; los inactivos en gris (unemphasized) — así el usuario sabe dónde caerán sus teclas.
  - **Restauración**: recuerda tamaño de paneles, columnas visibles, orden, filtros y última ubicación por usuario. Volver a la app = continuar donde quedó.
  - No repliques cromo de ventana custom (semáforos falsos, title bars imitación): en web usa tus paneles con el estilo del sistema de diseño.
- Multi-instancia: soporta la app abierta en varias pestañas sin corromper estado (sincroniza con BroadcastChannel/storage events cuando importe).
- Guarda el trabajo ante `visibilitychange`/`pagehide`: una pestaña de fondo puede morir.

## Gestión de archivos

- **Autosave es la norma**: guarda continuamente; nada de perder trabajo por no apretar ⌘S. Indica el estado sutilmente ("Guardado" / "Guardando…" / punto de cambios sin guardar). Si el usuario cierra con cambios sin persistir, intercepta con diálogo Guardar/Descartar/Cancelar.
- **Abrir**: botón + Nuevo prominente; "Recientes" con nombres reconocibles (no rutas), más reciente primero; browser de archivos propio solo si aporta (y entonces con la estructura mental del Finder: carpetas navegables, búsqueda, vista lista/grid).
- **Guardar/Exportar**: Duplicar > "Guardar como" (clarifica la relación); Exportar como… cuando cambia el formato, con selector de formato en el diálogo; el título del botón puede reflejar la tarea ("Insertar" en vez de "Abrir" si eso hace).
- **Subidas en web**: `<input type="file">` + zona de drop (ver Drag and drop); progreso por archivo con cancelar y reintentar; extensiones de archivo ocultas por defecto en la UI pero consultables.
- **Preview estilo Quick Look**: barra espaciadora o clic en el ícono del archivo → vista previa en overlay sin abrir el editor completo (PDF, imagen, audio). Enorme calidad de vida en sistemas con adjuntos.

## Full screen

- Ofrécelo para concentración o media: API Fullscreen del navegador (además del F11/el verde del sistema), entrada SIEMPRE iniciada por el usuario (botón en Ver o icono), salida con Esc.
- En full screen el chrome se auto-oculta si el contenido es el foco (presentaciones, player, foto): reaparece al mover el cursor arriba o tocar; los controles esenciales de la tarea permanecen accesibles.
- Al salir, restaura el layout exacto; ajusta proporciones sutilmente para el tamaño extra, sin reorganizar la interfaz (transición no disruptiva).

## Drag and Drop

- Primera clase en escritorio: reordenar filas/tarjetas, mover entre grupos/columnas (kanban), arrastrar archivos del sistema a zonas de subida, arrastrar ítems al sidebar (favoritos).
- Feedback completo: el ítem arrastrado se eleva (sombra + escala 1.02, semitransparente), las zonas válidas se señalan (borde/fondo acento suave), placeholder del hueco destino, auto-scroll en bordes, animación de asentamiento al soltar.
- Siempre con alternativa: menú contextual "Mover a ▸", botones de reorden, o modo editar. Drag es atajo, no única vía.
- En web: pointer events para reordenar interno (dnd-kit encaja con shadcn); API nativa de drag para archivos externos (`dragover`/`drop` + resaltar la zona).
- Spring-loading opcional: mantener el arrastre sobre una carpeta/pestaña la abre.

## Undo y Redo

- ⌘Z/⇧⌘Z globales sobre un stack de acciones del usuario (crear, editar, mover, eliminar) nombrando la acción en el menú Editar.
- Preferido sobre confirmaciones para acciones frecuentes reversibles: elimina directo + toast "Elemento eliminado · Deshacer".
- Confirma solo lo irreversible/costoso (borrar cuenta, enviar a 10.000 personas) con AlertDialog y el destructivo NO como default.

## Búsqueda y ⌘K

- **⌘K Command Palette** (shadcn `Command`): busca comandos + navegación + entidades en un solo lugar; con recientes al abrir, grupos (Acciones/Ir a/Resultados), atajos mostrados a la derecha, ejecución con Enter y flechas. Es el "menu bar buscable" del software web moderno y el equivalente funcional de la ayuda buscable de macOS.
- **⌘F** busca/filtra dentro de la vista actual (tabla, documento) con campo inline arriba, conteo de coincidencias y navegación siguiente/anterior.
- Búsqueda global persistente en la barra superior si el producto es contenido-céntrico: campo 28–32 px de alto, con alcance visible ("Buscar en clientes…"), sugerencias/recientes (con opción de borrar historial), tokens/filtros estilo scope.

## Settings

- ⌘, y menú de usuario → "Ajustes": panel modal (Dialog grande) o página con **sidebar interno de categorías** (patrón System Settings): categorías a la izquierda (28–32 px por fila, icono + label), contenido a la derecha en grupos con headers.
- Filas de ajuste: label a la izquierda + control a la derecha (switch, select, stepper); descripción 11–12 px secundaria debajo; aplicación inmediata (sin botón Guardar) salvo cambios peligrosos.
- Buscador de ajustes arriba si hay muchas categorías. Cuenta arriba; destructivo (cerrar sesión, eliminar) al final.
- Solo app-level aquí; ajustes de un documento van con el documento.

## Feedback y Loading

- Hover feedback en todo lo interactivo; presión (`:active`) sutil; cursor correcto.
- Operaciones de fondo con estado visible: "Guardando…", sync, cola de subidas en un popover de actividad; toasts (Sonner) abajo-derecha 3–5 s, no modales, apilables, con acción (Deshacer/Ver).
- Loading: <1 s nada; skeletons con la silueta real para tablas y paneles; progress determinada para subidas/exports (con % y cancelar); el resto de la UI sigue usable (carga por panel, no pantalla completa).
- Errores junto a su origen, específicos y accionables; validación inline en formularios (email al perder foco; contraseña antes de avanzar).

## Launching y Onboarding

- Arranque instantáneo al contenido: shell + skeleton, restaurando exactamente el estado anterior (vista, filtros, selección).
- Nada de tours obligatorios: onboarding contextual (tooltips la primera vez, checklist de primeros pasos descartable); pide permisos/datos solo en contexto.
- Estados vacíos que enseñan: cada módulo vacío con icono + explicación + CTA ("Importa tus primeros clientes").

## Dock menus → web

El Dock no existe en web, pero su función (acciones rápidas sin abrir la app) se traduce a: PWA instalada con **shortcuts del manifest** (clic derecho en el icono → "Nuevo pedido", "Buscar"); y dentro de la app, context menu en el logo/inicio con accesos rápidos. Igual que en macOS: cada acción del "dock" existe también dentro de la app.
