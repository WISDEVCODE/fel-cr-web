# FEL Costa Rica: cliente de escritorio

Aplicacion Electron + React. Solo habla con la API de FELWorker (`http://127.0.0.1:5180` por defecto).
El proceso principal guarda la sesion y es el unico que hace HTTP: el renderer solo pide acciones de una lista cerrada.

## Desarrollo

```
npm ci
npm run typecheck
npm run lint
npm test
npm run build        # genera out/
npm run dev          # abre la aplicacion con recarga
```

## Empaquetado

- Windows: `npm run dist:win` (instalador NSIS, x64).
- Linux: `npm run dist:linux` (AppImage, x64).

## Pendiente

- Conexion en modo red con HTTPS y huella fijada (hoy: http solo en loopback).
- Pruebas de interfaz (Testing Library) y de la aplicacion empaquetada.
