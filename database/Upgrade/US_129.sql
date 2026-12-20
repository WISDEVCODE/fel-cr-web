-- US_129: procedimientos de FELCR (Costa Rica). Mismos nombres que el legacy (database/Legacy/SM-14042025 Create Procedures.sql).
-- Lectura de documentos de Aspel SAE 5.0 (tablas con sufijo de empresa: FACTF{sufijo}, PAR_FACTF{sufijo}, CLIE{sufijo},
-- INVE{sufijo}, INVE_CLIB{sufijo}). CVE_DOC es el consecutivo del documento. El CABYS viene de INVE_CLIB{sufijo}.CAMPLIB1.
-- Los nombres de base y de tabla se arman con QUOTENAME; el sufijo se valida con LIKE antes de usarlo.
-- Cada procedimiento se crea o actualiza con CREATE OR ALTER: no tienen datos de ejemplo.

CREATE OR ALTER PROCEDURE [dbo].[cusp_FEL_WIS]
	@pCompanyId AS int = 0,
	@pSubsidiaryId AS int = 0,
	@pNumber AS varchar(20) = NULL,
	@pSerial AS varchar(10) = NULL,
	@pDocumentType AS varchar(4) = NULL,
	@pDataBase AS varchar(255),
	@pSuffix AS varchar(2)
AS
BEGIN
	SET NOCOUNT ON;

	DECLARE @DBSAE varchar(50), @Suffix varchar(2);
	SELECT @DBSAE = c.DBSAE, @Suffix = c.SuffixTable
	FROM dbo.Company c WHERE c.Id = @pCompanyId;

	IF @DBSAE IS NULL THROW 50001, 'La empresa no existe.', 1;
	IF @DBSAE <> @pDataBase OR @Suffix <> @pSuffix THROW 50002, 'La base o el sufijo no coinciden con la empresa.', 1;

	IF @pDocumentType = 'FACT'
		EXEC [dbo].[cusp_WIS_FEL_FACT_Get] @CompanyId = @pCompanyId, @SubsidiaryId = @pSubsidiaryId,
			@DatabaseName = @pDataBase, @TableSuffix = @pSuffix, @Number = @pNumber, @Serial = @pSerial;
	ELSE
		THROW 50003, 'Tipo de documento no soportado en esta versión (solo FACT).', 1;
END
GO

CREATE OR ALTER PROCEDURE [dbo].[cusp_WIS_FEL_FACT_Get]
	@CompanyId AS INT,
	@SubsidiaryId AS INT,
	@DatabaseName AS VARCHAR(255),
	@TableSuffix AS VARCHAR(2),
	@Number AS VARCHAR(20),
	@Serial AS VARCHAR(10)
AS
BEGIN
	SET NOCOUNT ON;
	IF @TableSuffix NOT LIKE '[0-9][0-9]' THROW 50004, 'El sufijo de tablas debe ser de dos dígitos.', 1;

	DECLARE @sql NVARCHAR(MAX) = N'
	SELECT
		RTRIM(f.CVE_DOC)                                  AS NumeroDocumento,
		''01''                                            AS TipoDocumento,
		f.FECHA_DOC                                       AS FechaEmision,
		f.STATUS                                          AS EstadoSAE,
		f.CONDICION                                       AS CondicionVenta,
		f.NUM_MONED                                       AS NumeroMoneda,
		f.TIPCAMB                                         AS TipoCambio,
		f.CAN_TOT                                         AS TotalVenta,
		f.DES_TOT                                         AS TotalDescuentos,
		f.IMP_TOT4                                        AS TotalIVA,
		LTRIM(RTRIM(cl.NOMBRE))                           AS ReceptorNombre,
		LTRIM(RTRIM(cl.RFC))                              AS ReceptorIdentificacion,
		CASE
			WHEN ISNULL(REPLACE(LTRIM(RTRIM(cl.RFC)),''-'',''''),'''') LIKE ''%[^0-9]%'' THEN ''''
			WHEN LEN(ISNULL(REPLACE(LTRIM(RTRIM(cl.RFC)),''-'',''''),'''')) = 9 THEN ''01''
			WHEN LEN(ISNULL(REPLACE(LTRIM(RTRIM(cl.RFC)),''-'',''''),'''')) = 10 THEN ''02''
			WHEN LEN(ISNULL(REPLACE(LTRIM(RTRIM(cl.RFC)),''-'',''''),'''')) IN (11, 12) THEN ''03''
			ELSE ''''
		END                                               AS ReceptorTipoIdentificacion,
		LTRIM(RTRIM(cl.ESTADO))                           AS ReceptorProvincia,
		LTRIM(RTRIM(cl.MUNICIPIO))                        AS ReceptorCanton,
		LTRIM(RTRIM(cl.LOCALIDAD))                        AS ReceptorDistrito,
		LTRIM(RTRIM(cl.CALLE))                            AS ReceptorDireccion,
		LTRIM(RTRIM(cl.PAIS))                             AS ReceptorPais,
		p.NUM_PAR                                         AS Linea,
		LTRIM(RTRIM(p.CVE_ART))                           AS Codigo,
		LTRIM(RTRIM(i.DESCR))                             AS Descripcion,
		LTRIM(RTRIM(ic.CAMPLIB1))                         AS Cabys,
		LTRIM(RTRIM(i.UNI_MED))                           AS UnidadMedida,
		p.CANT                                            AS Cantidad,
		p.PREC                                            AS PrecioUnitario,
		p.DESC1                                           AS Descuento,
		p.IMPU4                                           AS TarifaIVA,
		p.TOTIMP4                                         AS MontoIVA,
		p.TOT_PARTIDA                                     AS TotalLinea
	FROM ' + QUOTENAME(@DatabaseName) + N'.dbo.' + QUOTENAME('FACTF' + @TableSuffix) + N' f
	INNER JOIN ' + QUOTENAME(@DatabaseName) + N'.dbo.' + QUOTENAME('PAR_FACTF' + @TableSuffix) + N' p ON p.CVE_DOC = f.CVE_DOC
	LEFT JOIN ' + QUOTENAME(@DatabaseName) + N'.dbo.' + QUOTENAME('CLIE' + @TableSuffix) + N' cl ON LTRIM(RTRIM(cl.CLAVE)) = LTRIM(RTRIM(f.CVE_CLPV))
	LEFT JOIN ' + QUOTENAME(@DatabaseName) + N'.dbo.' + QUOTENAME('INVE' + @TableSuffix) + N' i ON LTRIM(RTRIM(i.CVE_ART)) = LTRIM(RTRIM(p.CVE_ART))
	LEFT JOIN ' + QUOTENAME(@DatabaseName) + N'.dbo.' + QUOTENAME('INVE_CLIB' + @TableSuffix) + N' ic ON LTRIM(RTRIM(ic.CVE_PROD)) = LTRIM(RTRIM(p.CVE_ART))
	WHERE f.TIP_DOC = ''F'' AND LTRIM(RTRIM(f.CVE_DOC)) = @Number
	ORDER BY p.NUM_PAR;';

	EXEC sp_executesql @sql, N'@Number varchar(20)', @Number = @Number;
END
GO

CREATE OR ALTER PROCEDURE [dbo].[cusp_WIS_FEL_FEXP_Get]
	@CompanyId AS INT,
	@SubsidiaryId AS INT,
	@DatabaseName AS VARCHAR(255),
	@TableSuffix AS VARCHAR(2),
	@Number AS VARCHAR(20),
	@Serial AS VARCHAR(10)
AS
BEGIN
	-- Pendiente: la factura de exportación de Costa Rica no está definida en SAE 5.0 de esta empresa.
	THROW 50010, 'Factura de exportación no soportada en esta versión.', 1;
END
GO

CREATE OR ALTER PROCEDURE [dbo].[cusp_WIS_FEL_NCRE_Get] @CompanyId AS INT, @SubsidiaryId AS INT, @DatabaseName AS VARCHAR(255),
	@TableSuffix AS VARCHAR(2), @Number AS VARCHAR(20), @Serial AS VARCHAR(10)
AS
BEGIN
	-- Pendiente: la nota de crédito de Costa Rica (referencia al documento original) no está definida en esta versión.
	THROW 50011, 'Nota de crédito no soportada en esta versión.', 1;
END
GO

CREATE OR ALTER PROCEDURE [dbo].[FEL_GetPendings]
AS
BEGIN
	SET NOCOUNT ON;
	SELECT
		d.Id,
		d.SAEDocumentId,
		d.SAENumber,
		d.SAESerial,
		d.DocumentType,
		e.Id AS CompanyId,
		s.Id AS SubsidiaryId,
		d.Status
	FROM dbo.Document d
	INNER JOIN dbo.Company e ON e.Id = d.CompanyId
	INNER JOIN dbo.Certificador c ON c.Id = e.IdCertificador
	INNER JOIN dbo.Subsidiary s ON s.Id = d.SubsidiaryId AND s.CompanyId = e.Id
	WHERE d.Status = 'PENDIENTE';
END
GO
