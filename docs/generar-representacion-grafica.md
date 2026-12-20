# Generar representación gráfica

URL: https://www.ComprobantesElectronicosCR.com/api/consultapdf.[stag|prod].44

### JSON de ejemplo
``` JSON
{
    "api_key": "xccvvcx",
    "clave": "506300125000310124662700100001050000000003100000001",
    "formato": "carta",
    "lenguaje": "es_CR"
}
```

### Respuestas
Nodes de la respuesta:

- code: es el código de respuesta del proceso. Ver: Catálogo de respuestas
- status: estado de la solicitud http
- data: en caso de que el código de respuesta sea 1, es el documento en Base64.
- mimetype: indica el mime-type de la respuesta codificada en el Base64
  - application/pdf: para el formato carta
  - text/html: para el formato rollo
- titulo: Nombre que debe llevar el documento. (Según documentación de la DGT).
- nodos: indica a detalle los nodos que se deben verificar para que la solicitud se procese correctamente.

### Respuesta con errror en la valdicación de la estructura de datos
``` JSON
{
    "code": 28,
    "status": 200,
    "data": "Error al validar datos.",
    "nodos": [
        "Nodo: xml. Requerido."
    ]
}
```

### Respuesta de documento procesado correctamente
``` JSON
{
    "status": "200",
    "code": "1",
    "data": "JVBERi0xLjMKJ.....lJUVPRgo=",
    "mimetype": "application/pdf",
    "titulo": "506300125000310124662700100001050000000003100000001.pdf"
}
```
