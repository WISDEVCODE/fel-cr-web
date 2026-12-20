# Consultar respuesta de la DGT

URL: https://www.ComprobantesElectronicosCR.com/api/consultahacienda.[stag|prod].44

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
- hacienda_result: en caso de que el código de respuesta sea 1, es la respuesta recibida por la DGT.

  - clave: clave del documento.
  - fecha: fecha de procesamiento por aparte de la DGT.
  - ind-estado: aceptado o rechazo, según el criterio de la DGT.
  - respuesta-xml: el XML con la respuesta de la DGT.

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
    "status": "200",
    "code": "1",
    "hacienda_result": {
        "clave": "506300125000310124662700100001050000000003100000001",
        "fecha": "2025-02-04T12:07:52-06:00",
        "ind-estado": "aceptado",
        "respuesta-xml": "PD94bWwgdmVyc2lv......jaWVuZGE+"
    }
}
```