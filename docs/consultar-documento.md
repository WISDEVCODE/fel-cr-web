# Consultar documento

URL: https://www.ComprobantesElectronicosCR.com/api/consultadocumento.[stag|prod].44

### JSON de ejemplo
``` JSON
{
    "api_key": "xccvvcx",
    "clave": "506300125000310124662700100001050000000003100000001"
}
```

Respuestas:
Nodes de la respuesta:
- code: es el código de respuesta del proceso. Ver: Catálogo de respuestas
- status: estado de la solicitud http
- data: en caso de que el código de respuesta sea 1, es el XML sellado en Base64.
### Respuesta con errror en la valdicación de la estructura de datos
``` JSON
{
    "code": 33,
    "status": 200,
    "data": "Error al validar datos."
}
```

### Respuesta de documento procesado correctamente
``` JSON
{
    "data": "PD94bWwgdmV...........CjwvVGlxdWV0ZUVsZWN0cm9uaWNvPgo=",
    "status": "200",
    "code": "1"
}
```