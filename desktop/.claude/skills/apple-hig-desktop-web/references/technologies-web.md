# Tecnologías Apple → Equivalentes en un sistema web desktop

De la sección Technologies del HIG, esto es lo que APLICA a un sistema web y cómo se traduce. Lo demás (CarPlay, HealthKit, HomeKit, App Clips, iMessage apps, ARKit, Live Photos, Digital Crown, etc.) es nativo de plataformas Apple y queda fuera del alcance web por diseño.

## Sign in with Apple → autenticación
- Si ofreces login social, incluye "Continuar con Apple" junto a Google (Apple lo exige en apps nativas cuando hay otros logins sociales; en web es buena práctica de paridad): botones del mismo tamaño y jerarquía, con las guías de marca de cada proveedor (botón negro/blanco oficial de Apple, sin recrear el logo).
- Principios HIG de cuentas: retrasa el registro, explica el beneficio, minimiza datos, soporta passkeys/gestores de contraseñas (autocomplete correcto), y ofrece eliminar cuenta.

## Apple Pay → pagos web
- Apple Pay funciona en la WEB vía Payment Request API / Apple Pay JS en Safari: si tu sistema cobra, ofrécelo con el botón oficial (Apple Pay button, estilos black/white, sin modificar) junto a tus otros métodos.
- HIG de pagos: el botón de pago expresa la acción ("Pagar con Apple Pay"), el resumen es claro antes de confirmar, y los errores de pago son específicos y recuperables.

## iCloud → sincronización y continuidad
- El principio, no la tecnología: el usuario espera que su trabajo esté en todos sus dispositivos sin pensar en "guardar" ni "sincronizar". En web: estado en servidor con autosave, indicadores sutiles de sync ("Guardado hace un momento"), resolución de conflictos amable (mostrar ambas versiones, nunca pisar silencioso), y continuidad de sesión entre dispositivos (retomar donde quedó).

## Siri / Shortcuts → automatización
- Equivalente web: Command Palette ⌘K con acciones nombradas de forma predecible, URLs limpias y direccionables (cada vista con su enlace = "deep links"), y webhooks/API si el producto lo amerita. Acciones frecuentes expuestas como atajos de teclado.

## Machine Learning / Generative AI (guía HIG de GenAI aplicada)
- La IA propone, el usuario dispone: resultados generados se presentan como sugerencias editables, nunca acciones ejecutadas sin confirmación cuando hay consecuencias.
- Marca claramente el contenido generado; deja regenerar, editar y descartar fácil; comunica límites e incertidumbre sin tecnicismos.
- Estados de proceso: generación con progreso/streaming visible y cancelable; errores con reintento.
- Privacidad primero: explica qué datos se usan para la IA y ofrece control.

## VoiceOver / Accessibility → lectores de pantalla web
- Traducción directa: HTML semántico, roles ARIA correctos (grid para tablas interactivas, dialog, menu, tree), labels en iconos, orden de foco, live regions para toasts y cambios de estado, y navegación completa por teclado. La sección Accesibilidad de foundations-desktop.md es la implementación.

## Maps → mapas embebidos
- MapKit JS existe para web (o el proveedor que uses): mapas dentro de contenedores con aspect-ratio, controles accesibles, no secuestrar el scroll de la página, y siempre alternativa textual (dirección escrita) junto al mapa.

## Wallet / Tap to Pay / NFC / ID Verifier
- Fuera del alcance web directo. Si tu sistema emite pases o cobra presencial, enlaza a los flujos nativos correspondientes; en la UI web solo describe y dispara (p. ej. "Agregar a Apple Wallet" con el badge oficial cuando generes .pkpass).

## SharePlay / colaboración
- El principio aplicable: colaboración con presencia visible (avatares, cursores/selección de otros con color por persona), cambios en vivo sin robar el foco, y actividad reciente consultable. Ver patterns-desktop.md § ventanas y el patrón de compartir.
