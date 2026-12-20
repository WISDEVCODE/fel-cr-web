-- Bitacora por documento: request enviado, respuesta del certificador y resultado.
-- El worker crea esta tabla al arrancar (SemillaInicial); este script es para desplegar a mano.
-- Idempotente: si la tabla ya existe, no hace nada.
IF OBJECT_ID('dbo.BITACORA_DOCUMENTO', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[BITACORA_DOCUMENTO] (
        [Id]            bigint        IDENTITY(1,1) NOT NULL CONSTRAINT PK_BITACORA_DOCUMENTO PRIMARY KEY,
        [FechaHora]     datetime2     NOT NULL CONSTRAINT DF_BITACORA_DOCUMENTO_FechaHora DEFAULT SYSDATETIME(),
        [IdTransaccion] nvarchar(50)  NOT NULL,
        [Certificador]  nvarchar(50)  NULL,
        [Operacion]     nvarchar(20)  NOT NULL,
        [Estatus]       nvarchar(20)  NULL,
        [UUID]          nvarchar(64)  NULL,
        [Mensaje]       nvarchar(1000) NULL,
        [XmlRequest]    nvarchar(max) NULL,
        [XmlRespuesta]  nvarchar(max) NULL
    );
    CREATE INDEX IX_BITACORA_DOCUMENTO_IdTransaccion ON [dbo].[BITACORA_DOCUMENTO] ([IdTransaccion], [Id]);
END
