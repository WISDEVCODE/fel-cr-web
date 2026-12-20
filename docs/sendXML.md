# sendXML (Todos los tipos de documentos)

Este método permite que el cliente generé su propio XML, en este caso Facturación Electrónica Costa Rica | Comprobantes Electrónicos CR , se encargará de realizar el sellado y enviarlo a la DGT.

URL: https://www.ComprobantesElectronicosCR.com/api/sendXML.[stag|prod].44

### Json de ejemplo
``` JSON
{
  "api_key": "xccvvcx",
  "xml": "PHhtbD48L3htbD4=",
   "parametro_documento":{
        "logo":"",
        "texto":""  
    },
    "envio":{
        "aplica":"1",
        "logo":"",
        "texto":"",
        "receptor":{
            "correo": "username@domain.tld"
        },
        "emisor":{
            "correo": "username@domain.tld"
        }
    },
    "cdp":{
        "cod_proveedor": "",
        "pdf":""
    }
}
```

### Respuestas
Nodes de la respuesta:
- code: es el código de respuesta del proceso. Ver: Catálogo de respuestas
- status: estado de la solicitud http
- data: en caso de que el código de respuesta sea 1, es el XML sellado en Base64.
- nodos: indica a detalle los nodos que se deben verificar para que la solicitud se procese correctamente.
- fecha: fecha del documento
- emisor
  - tipoIdentificacion: Tipo de identificación del emisor
  - numeroIdentificacion: Número de identificación del emisor
- receptor
  - tipoIdentificacion: Tipo de identificación del receptor
  - numeroIdentificacion: Número de identificación del receptor

### Respuesta con error en la validación de la estructura de datos
``` JSON
{
    "code": 28,
    "status": 200,
    "data": "Error al validar datos.",
    "nodos": [
        "Nodo: xml. Requerido."
    ],
    "error": "Validación de datos",
    "fecha": "",
    "emisor": {
        "tipoIdentificacion": "",
        "numeroIdentificacion": ""
    },
    "receptor": {
        "tipoIdentificacion": "",
        "numeroIdentificacion": ""
    }
}
```

### Respuesta de documento procesado correctamente
``` JSON
{
    "fecha": "2025-01-30T15:16:00-06:00",
    "emisor": {
        "tipoIdentificacion": "02",
        "numeroIdentificacion": "3101246627"
    },
    "receptor": {
        "tipoIdentificacion": "02",
        "numeroIdentificacion": "3101246627"
    },
    "clave": "50630012500310124662700100001100000000007100000001",
    "data": "PD94bWwgdmV...........CjwvVGlxdWV0ZUVsZWN0cm9uaWNvPgo=",
    "status": "200",
    "code": "1"
}
```