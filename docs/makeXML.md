# makeXML

## (Factura electrónica, nota de débito y crédito, tiquete, factura de exportación, factura de compra)

``` JSON
{ 
    "api_key":"",
    "clave": {
        "sucursal":"",
        "terminal":"",
        "tipo":"",
        "comprobante":"",
        "pais":"",
        "dia":"", 
        "mes":"", 
        "anno":"",
        "situacion_presentacion":"",
        "codigo_seguridad":""
    },
    "encabezado": {
        "codigo_actividad":"",
        "CodigoActividadReceptor":"",
        "fecha":"", 
        "condicion_venta":"",
        "CondicionVentaOtros":"",
        "plazo_credito":"" 
    },
    "emisor": {
        "nombre":"",
        "identificacion":{
            "tipo":"",
            "numero":"" 
        },
        "Registrofiscal8707":"",
        "nombre_comercial":"",
        "ubicacion":{ 
            "provincia":"",
            "canton":"", 
            "distrito":"",
            "barrio":"",
            "sennas":""
        },
        "OtrasSenasExtranjero": "",
        "telefono":{
            "cod_pais":"506",
            "numero":"60483299"
        },
        "correo_electronico":[ 
            "lcalderon@cyberfuel.com" 
        ]
    },
    "receptor":{
        "nombre":"",
        "identificacion":{
            "tipo":"",
            "numero":""
        },
        "nombre_comercial":"",
        "ubicacion":{
            "provincia":"",
            "canton":"",
            "distrito":"",
            "barrio":"",
            "sennas":""
        },
        "sennas_extranjero":"", 
        "telefono":{ 
            "cod_pais":"", 
            "numero":"" 
        }, 
        "correo_electronico":"example@domain.com"
    },
    "detalle":[{
        "numero":"", 
        "partida":"", 
        "codigo_hacienda": "", 
        "codigo":[{
            "tipo": "",
            "codigo": ""
        }], 
        "cantidad": "", 
        "unidad_medida": "", 
        "TipoTransaccion":"", 
        "unidad_medida_comercial": "", 
        "detalle": "", 
        "NumeroVINoSerie": [
            "NumeroVINoSerie",
            "NumeroVINoSerie", 
            "NumeroVINoSerie", 
            "NumeroVINoSerie"
        ],
        "registromedicamento":"",
        "formafarceutica":"", 
        "DetalleSurtido": [{
            "CodigoCABYSSurtido": "",
            "CodigoComercialSurtido":[{
                "TipoSurtido":"",
                "CodigoSurtido":""
            }], 
            "CantidadSurtido":"",
            "UnidadMedidaSurtido":"",
            "UnidadMedidaComercialSurtido":"",
            "DetalleSurtido":"", 
            "PrecioUnitarioSurtido":"", 
            "MontoTotalSurtido":"", 
            "DescuentoSurtido": [{
                "MontoDescuentoSurtido":"",
                "CodigoDescuentoSurtido":"", 
                "DescuentoSurtidoOtros":""
            }],
            "SubTotalSurtido":"", 
            "IVACobradoFabricaSurtido":"",
            "BaseImponibleSurtido":"",
            "ImpuestoSurtido":[{
                "CodigoImpuestoSurtido":"", 
                "CodigoImpuestoOTROSurtido":"", 
                "CodigoTarifaIVASurtido":"", 
                "TarifaSurtido":"", 
                "DatosImpuestoEspecificoSurtido":{
                    "CantidadUnidadMedidaSurtido":"", 
                    "PorcentajeSurtido":"", 
                    "ProporcionSurtido":"",
                    "VolumenUnidadConsumoSurtido":"",
                    "ImpuestoUnidadSurtido":""
                },
                "MontoImpuestoSurtido":""
            }] 
        }], 
        "precio_unitario":"", 
        "monto_total":"",
        "descuento":[{ 
            "monto":"",
            "CodigoDescuento":"", 
            "CodigoDescuentoOTRO":"", 
            "naturaleza":""
        }],
        "subtotal":"", 
        "IVACobradoFabrica":"", 
        "baseimponible":"",
        "impuestos":[{ 
            "codigo":"", 
            "CodigoImpuestoOTRO":"", 
            "CodigoTarifaIVA":"", 
            "tarifa":"", 
            "factoriva":"", 
            "DatosImpuestoEspecifico":{ 
                "CantidadUnidadMedida":"", 
                "Porcentaje":"", 
                "Proporcion":"", 
                "VolumenUnidadConsumo":"", 
                "ImpuestoUnidad":"" 
            }, 
            "monto":"", 
            "MontoExportacion":"", 
            "exoneracion":{ 
                "tipodocumento":"", 
                "TipoDocumentoOTRO":"", 
                "numerodocumento":"", 
                "Articulo":"", 
                "Inciso":"", 
                "nombreinstitucion":"", 
                "NombreInstitucionOtros":"", 
                "fechaemision":"", 
                "TarifaExonerada":"", 
                "montoexoneracion":"" 
            }
        }], 
        "ImpuestoAsumidoEmisorFabrica":"", 
        "impuestoneto":"", 
        "montototallinea":""
    }], 
    "otroscargos":[{ 
        "tipodocumento":"", 
        "TipoDocumentoOTROS":"", 
        "IdentificacionTercero":{
            "tipo":"", 
            "numero":""
        },
        "nombre":"", 
        "detalle":"", 
        "porcentaje":"", 
        "montocargo":""
    }], 
    "resumen":{ 
        "moneda":"", 
        "tipo_cambio":"", 
        "totalserviciogravado":"", 
        "totalservicioexento":"", 
        "totalservicioexonerado":"", 
        "TotalServNoSujeto":"", 
        "totalmercaderiagravado":"", 
        "totalmercaderiaexento":"", 
        "totalmercaderiaexonerado":"", 
        "TotalMercNoSujeta":"", 
        "totalgravado":"", 
        "totalexento":"", 
        "totalexonerado":"", 
        "TotalNoSujeto":"", 
        "totalventa":"", 
        "totaldescuentos":"", 
        "totalventaneta":"", 
        "TotalDesgloseImpuesto":[{
            "Codigo":"", 
            "CodigoTarifaIVA":"", 
            "TotalMontoImpuesto":"" 
        }], 
        "totalimpuestos":"", 
        "TotalImpAsumEmisorFabrica":"", 
        "totalivadevuelto":"", 
        "totalotroscargos":"", 
        "MedioPago":[{ 
            "TipoMedioPago":"", 
            "MedioPagoOtros":"", 
            "TotalMedioPago":"" 
        }], 
        "totalcomprobante":""
    }, 
    "referencia":[{ 
        "TipoDocIR":"", 
        "TipoDocRefOTRO":"", 
        "numero_documento":"", 
        "fecha_emision":"", 
        "codigo":"", 
        "CodigoReferenciaOTRO":"", 
        "razon":""
    }],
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
    },
    "otros": [
      { 
        "codigo": "CECR_DSLN_1", 
        "texto": "Lote 4521, vence 2027-03" 
      }
    ]
}
```

Respuestas:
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
- cdp:
  - codigo: código de error al procesar la solicitud CDP
        01: Se ha generado la solicitud
        02: Proveedor no encontrado
        03: El PDF no fue enviado en un BASE64 válido
        04: No se puede generar la solicitud
- msg: Descripción del error al procesar la solicitud de CDP

### Respuesta con error en la validación de la estructura de datos
``` JSON
{
    "code": 28,
    "status": 200,
    "data": "Error al validar datos.",
    "nodos": [
        "Nodo: Detalle -> 1 -> impuestos -> 1. El nodo tiene una profundidad incorrecta."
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
    "clave": "50630012500310124662700100001040000000007100000001",
    "data": "PD94bWwgdmV...........CjwvVGlxdWV0ZUVsZWN0cm9uaWNvPgo=",
    "status": "200",
    "code": "1"
}
```


