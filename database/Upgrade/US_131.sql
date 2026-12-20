-- US_131: endpoints del certificador (Hacienda v4.4). Idempotente: agrega columnas, no borra nada.
-- La URL de impresion (PDF) usa la columna legacy PrintEndPoint.
IF COL_LENGTH('dbo.Certificador', 'MakeXmlEndpoint') IS NULL
    ALTER TABLE [dbo].[Certificador] ADD [MakeXmlEndpoint] varchar(255) NULL;
IF COL_LENGTH('dbo.Certificador', 'SendXmlEndpoint') IS NULL
    ALTER TABLE [dbo].[Certificador] ADD [SendXmlEndpoint] varchar(255) NULL;
IF COL_LENGTH('dbo.Certificador', 'GetDocumentEndpoint') IS NULL
    ALTER TABLE [dbo].[Certificador] ADD [GetDocumentEndpoint] varchar(255) NULL;
IF COL_LENGTH('dbo.Certificador', 'GetDgtResponseEndpoint') IS NULL
    ALTER TABLE [dbo].[Certificador] ADD [GetDgtResponseEndpoint] varchar(255) NULL;
GO
