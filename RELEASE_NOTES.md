# Notas de versión

## 1.0.0

Primera versión del sistema FEL Costa Rica para Aspel SAE 5.0.

- Worker (FELWorker): API local con autenticación JWT y permisos por rol, ciclo de certificación y bitácora por documento.
- Base de datos FELCR: esquema legacy, bitácora `BITACORA_DOCUMENTO` y procedimientos `cusp_FEL_WIS` y `FEL_GetPendings`.
- Cliente de escritorio (Windows y Linux): administración de usuarios, roles, empresas, sucursales, certificadores, monitor de documentos, configuración y logs.
- Certificador: el ciclo completo funciona contra un certificador **simulado** (makeXML, consulta a la DGT y PDF). La conexión HTTP real al certificador de Costa Rica está pendiente.
