# Mapeo HIG macOS → shadcn/ui

Cómo lograr el look & feel Apple desktop con shadcn/ui + Tailwind. Regla general: componente shadcn estándar + tokens de `assets/hig-desktop-tokens.css` (que sobreescriben las variables de shadcn) + los ajustes puntuales de abajo.

## Setup

1. Importa `hig-desktop-tokens.css` DESPUÉS del CSS de shadcn: redefine `--background`, `--primary`, `--radius`, etc. con la paleta Apple.
2. Tailwind: `fontFamily.sans = ['-apple-system','BlinkMacSystemFont','"SF Pro Text"','"Segoe UI"','Roboto','sans-serif']`; base font-size 13px (`html { font-size: 13px }` si usas rem coherente, o utilidades text-[13px]).
3. Iconos: lucide-react (ya es el default de shadcn), tamaño 16–18, `strokeWidth={1.8}`.

## Tabla de mapeo por componente

| HIG macOS | shadcn | Ajustes para el look Mac |
|---|---|---|
| Menu bar | `Menubar` | Altura compacta (h-8), texto 13, sin borde inferior grueso — hairline; ítems con `MenubarShortcut` mostrando ⌘ |
| Menús / pull-down | `DropdownMenu` | `DropdownMenuShortcut` en cada ítem con atajo; iconos 16 a la izquierda; destructivo `text-destructive` al final tras `Separator` |
| Context menu | `ContextMenu` | En cada fila/tarjeta/entidad; mismas acciones que la UI visible |
| Command palette / ⌘K | `Command` + `CommandDialog` | Grupos (Sugerencias/Acciones/Ir a), `CommandShortcut`, abrir con ⌘K global, recientes al inicio |
| Sidebar | `Sidebar` (bloque sidebar-07/08) | `collapsible="icon"`, ancho 240–260, iconos en `text-primary`, grupos con `SidebarGroupLabel` (11px uppercase), fila activa `bg-primary/12 text-primary` |
| Split view + divisores | `Resizable` (`ResizablePanelGroup`) | `withHandle` sutil; mínimos por panel; persiste tamaños (autoSaveId) |
| Área scrolleable | `ScrollArea` | Scrollbars finos estilo overlay |
| Toolbar | composición: div h-11/h-13 + `Button variant="ghost" size="icon"` | Iconos 18 en botones 8×8 (h-8 w-8); `Tooltip` con nombre + atajo; grupo trailing con UN `Button` default (acento) |
| Tabla de datos | `Table` o DataTable (TanStack) | Filas h-9 (36px) / h-7 densa; `even:bg-muted/40` para alternadas; headers 12px medium text-muted-foreground clicables con ▲▼; selección `data-[state=selected]:bg-primary/15`; ContextMenu por fila; acciones al hover `opacity-0 group-hover:opacity-100` |
| Outline/árbol | DataTable con indent + chevron, o Collapsible anidado | Disclosure ▸ rota 90° al abrir |
| Alert de confirmación | `AlertDialog` | Botonera derecha: `AlertDialogCancel` + `AlertDialogAction` (default acento; destructivo → `variant="destructive"` y NUNCA autoFocus si es destructivo) |
| Diálogo de tarea | `Dialog` | max-w-lg/2xl; foco al primer campo; Enter envía, Esc cancela |
| Sheet lateral de edición | `Sheet side="right"` | w-[420px]–[480px]; footer con Cancel/Guardar; confirmar descarte si hay cambios |
| Popover / panel anclado | `Popover` | Para filtros, actividad, centro de notificaciones |
| Inspector | `Resizable` panel derecho + `Tabs` | 280–320px, plegable desde toolbar |
| Tooltip | `Tooltip` | delayDuration≈700; contenido: label + `<kbd>⌘S</kbd>` |
| Select (pop-up button) | `Select` | h-8, radio 6, texto 13 |
| Combo box | `Combobox` (Command+Popover pattern) | Cuando se puede escribir además de elegir |
| Checkbox / Radio / Switch | `Checkbox` `RadioGroup` `Switch` | Checkbox 4 (16px) con `data-[state=indeterminate]` para mixto; Switch solo efecto inmediato |
| Segmented | `Tabs` (variante pill) o `ToggleGroup type="single"` | h-7, fondo `bg-muted`, thumb blanco/oscuro con sombra sutil |
| Campos | `Input` `Textarea` `Label` | h-8, radio 6, texto 13; Label 12px arriba; error con `aria-invalid` + borde destructive + mensaje 12px |
| Search field | `Input` con lupa + `CommandDialog` para global | ⌘F local, ⌘K global |
| Slider / Progress / Spinner | `Slider` `Progress` + Loader2 animado | Progress h-1.5 |
| Toast | `Sonner` | position bottom-right, con action (Deshacer) |
| Banner de estado | `Alert` | Arriba del contenido; variante destructive para errores |
| Badge/Tag | `Badge` | `bg-{color}/15 text-{color}` estilo tinte Apple |
| Fecha | `Calendar` + `Popover` | Formato con Intl según locale |
| Breadcrumb (rutas/jerarquía) | `Breadcrumb` | 12–13px, separador ›, último en label |
| Skeleton | `Skeleton` | Silueta real de filas/tarjetas; respeta reduced-motion |
| Onboarding contextual | `Tooltip`/`Popover` dirigidos + `Checklist` custom | Nunca tour bloqueante |
| Quick Look preview | `Dialog` grande sin chrome + visor | Abrir con Space sobre el ítem seleccionado |

## Recetas clave

### Fila de sidebar activa (look Mac)
```tsx
<SidebarMenuButton isActive className="data-[active=true]:bg-primary/12 data-[active=true]:text-primary h-8 text-[13px]">
  <Users className="size-4" /> Clientes
  <SidebarMenuBadge>12</SidebarMenuBadge>
</SidebarMenuButton>
```

### Botonera de diálogo (orden Apple)
```tsx
<DialogFooter>            {/* derecha: Cancel y a SU derecha el default */}
  <Button variant="outline">Cancelar</Button>
  <Button type="submit">Guardar</Button>   {/* acento, Enter */}
</DialogFooter>
```

### Atajos globales
```tsx
useEffect(() => {
  const h = (e: KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === "k") { e.preventDefault(); setCmdOpen(true); }
    if (mod && e.key === "s") { e.preventDefault(); save(); }
    if (mod && e.key === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  };
  window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
}, []);
```
Muestra el símbolo correcto por plataforma: `navigator.platform.includes("Mac") ? "⌘" : "Ctrl"`.

### Ítem de menú con atajo
```tsx
<DropdownMenuItem onSelect={duplicate}>
  <CopyPlus className="size-4" /> Duplicar
  <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
</DropdownMenuItem>
```

### Toast con deshacer (patrón undo > confirmar)
```tsx
deleteItem(id);
toast("Elemento eliminado", { action: { label: "Deshacer", onClick: () => restore(id) } });
```

## Anti-patrones a evitar con shadcn
- Radius global grande (0.75rem+) → look "web genérico"; Apple desktop usa 5–8 px en controles (el token ya lo fija en `--radius: 6px`).
- Sombras dramáticas en tarjetas del contenido: hairline + fondo elevated bastan; las sombras grandes son para elementos FLOTANTES (menús, diálogos).
- Botones default por doquier: UNO por vista; el resto outline/ghost.
- Texto base 16px de Tailwind: la densidad Mac pide 13–14.
- Ocultar ítems de menú no disponibles: deshabilítalos.
