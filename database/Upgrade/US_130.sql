-- US_130: esquema FELCR (Costa Rica) tomado de database/Legacy/SM1-2025-04-5 - Create Tables.sql.
-- Idempotente: cada tabla y cada llave se crea solo si no existe. No borra nada.
-- La bitacora por documento vive en US_128 (BITACORA_DOCUMENTO).

IF OBJECT_ID(N'dbo.Certificador', N'U') IS NULL
CREATE TABLE [dbo].[Certificador] (
    [Id]            bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Certificador PRIMARY KEY,
    [Name]          varchar(50)  NULL,
    [EndPoint]      varchar(100) NULL,
    [PrintEndPoint] varchar(100) NULL,
    [CommercialName] varchar(100) NULL,
    [Nit]           varchar(100) NULL,
    [UsuarioWS]     varchar(100) NULL,
    [PasswordWS]    varchar(100) NULL,
    [Key]           varchar(100) NULL,
    [SecurityKey]   varchar(100) NULL
);
GO

IF OBJECT_ID(N'dbo.Role', N'U') IS NULL
CREATE TABLE [dbo].[Role] (
    [Id]                      int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Role PRIMARY KEY,
    [Name]                    varchar(25) NULL,
    [State]                   bit NOT NULL,
    [CanAccessMonitor]        bit NOT NULL,
    [CanCancel]               bit NOT NULL,
    [CanAccessDocuments]      bit NOT NULL,
    [CanAccessCompanies]      bit NOT NULL,
    [CanAccessUsers]          bit NOT NULL,
    [CanAccessLogs]           bit NOT NULL,
    [CanAccessConfigurations] bit NOT NULL,
    [CanSign]                 bit NOT NULL,
    [CanAccessRoles]          bit NOT NULL,
    [CanAccessCertifiers]     bit NOT NULL
);
GO

IF OBJECT_ID(N'dbo.[User]', N'U') IS NULL
CREATE TABLE [dbo].[User] (
    [Id]        int IDENTITY(1,1) NOT NULL CONSTRAINT PK_User PRIMARY KEY,
    [IdRole]    int NULL,
    [UserName]  varchar(50) NOT NULL,
    [Password]  varchar(50) NOT NULL,
    [FullName]  varchar(150) NULL,
    [State]     bit NOT NULL
);
GO

IF OBJECT_ID(N'dbo.Company', N'U') IS NULL
CREATE TABLE [dbo].[Company] (
    [Id]             bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Company PRIMARY KEY,
    [IdCertificador] bigint NOT NULL,
    [Nit]            varchar(15) NOT NULL,
    [Address]        varchar(100) NOT NULL,
    [Municipality]   varchar(50) NULL,
    [Province]       varchar(50) NULL,
    [Phone]          varchar(50) NULL,
    [DTEFolder]      varchar(250) NULL,
    [DBSAE]          varchar(50) NOT NULL,
    [SuffixTable]    varchar(2) NULL,
    [Name]           varchar(255) NULL
);
GO

IF OBJECT_ID(N'dbo.Subsidiary', N'U') IS NULL
CREATE TABLE [dbo].[Subsidiary] (
    [Id]               bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Subsidiary PRIMARY KEY,
    [EstablishmentName] varchar(100) NULL,
    [CompanyId]        bigint NOT NULL,
    [EstablishmentCode] varchar(5) NOT NULL,
    [PostalCode]       varchar(6) NOT NULL,
    [Country]          varchar(2) NOT NULL,
    [SubsidiaryFolder] varchar(150) NULL
);
GO

IF OBJECT_ID(N'dbo.Document', N'U') IS NULL
CREATE TABLE [dbo].[Document] (
    [Id]             bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Document PRIMARY KEY,
    [CompanyId]      bigint NOT NULL,
    [SubsidiaryId]   bigint NOT NULL,
    [Status]         varchar(50) NOT NULL,
    [Result]         varchar(max) NULL,
    [SAEDocumentId]  varchar(50) NOT NULL,
    [SAENumber]      int NOT NULL,
    [SAESerial]      varchar(50) NOT NULL,
    [SendDate]       datetime NOT NULL,
    [DocumentType]   varchar(10) NOT NULL,
    [UUID]           varchar(50) NULL,
    [AnnulmentUUID]  varchar(50) NULL,
    [ControlNumber]  varchar(100) NULL,
    [Sign]           nvarchar(max) NULL,
    [ReceivedStamp]  varchar(255) NULL,
    [url_pdf]        nvarchar(max) NULL
);
GO

IF OBJECT_ID(N'dbo.Setting', N'U') IS NULL
CREATE TABLE [dbo].[Setting] (
    [id]          int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Setting PRIMARY KEY,
    [key]         varchar(25) NULL,
    [value]       varchar(max) NULL,
    [description] varchar(255) NULL
);
GO

IF OBJECT_ID(N'dbo.FK_CompanyCertificador', N'F') IS NULL
ALTER TABLE [dbo].[Company] ADD CONSTRAINT FK_CompanyCertificador FOREIGN KEY ([IdCertificador]) REFERENCES [dbo].[Certificador] ([Id]);
GO
IF OBJECT_ID(N'dbo.FK_SubsidiaryCompany', N'F') IS NULL
ALTER TABLE [dbo].[Subsidiary] ADD CONSTRAINT FK_SubsidiaryCompany FOREIGN KEY ([CompanyId]) REFERENCES [dbo].[Company] ([Id]);
GO
IF OBJECT_ID(N'dbo.FK_DocumentCompany', N'F') IS NULL
ALTER TABLE [dbo].[Document] ADD CONSTRAINT FK_DocumentCompany FOREIGN KEY ([CompanyId]) REFERENCES [dbo].[Company] ([Id]);
GO
IF OBJECT_ID(N'dbo.FK_DocumentSubsidiary', N'F') IS NULL
ALTER TABLE [dbo].[Document] ADD CONSTRAINT FK_DocumentSubsidiary FOREIGN KEY ([SubsidiaryId]) REFERENCES [dbo].[Subsidiary] ([Id]);
GO
IF OBJECT_ID(N'dbo.FK_UserRole', N'F') IS NULL
ALTER TABLE [dbo].[User] ADD CONSTRAINT FK_UserRole FOREIGN KEY ([IdRole]) REFERENCES [dbo].[Role] ([Id]);
GO

-- Columnas que el sistema necesita y el legacy no trae. Se agregan a la tabla legacy, sin cambiar las existentes.
-- Permisos del rol (legacy: CanCancel, CanAccessDocuments, CanSign, CanAccessMonitor, ...)
IF COL_LENGTH('dbo.Role', 'CanDiscard') IS NULL
    ALTER TABLE [dbo].[Role] ADD [CanDiscard] bit NOT NULL CONSTRAINT DF_Role_CanDiscard DEFAULT 0;
IF COL_LENGTH('dbo.Role', 'CanQueryClients') IS NULL
    ALTER TABLE [dbo].[Role] ADD [CanQueryClients] bit NOT NULL CONSTRAINT DF_Role_CanQueryClients DEFAULT 0;
IF COL_LENGTH('dbo.Role', 'CanCreateClients') IS NULL
    ALTER TABLE [dbo].[Role] ADD [CanCreateClients] bit NOT NULL CONSTRAINT DF_Role_CanCreateClients DEFAULT 0;
GO

-- Usuario: cambio de clave obligatorio en el primer inicio de sesion. Las claves PBKDF2 pesan ~130 caracteres.
IF COL_LENGTH('dbo.[User]', 'DebeCambiarClave') IS NULL
    ALTER TABLE [dbo].[User] ADD [DebeCambiarClave] bit NOT NULL CONSTRAINT DF_User_DebeCambiarClave DEFAULT 0;
IF (SELECT c.max_length FROM sys.columns c WHERE c.object_id = OBJECT_ID(N'dbo.[User]') AND c.name = 'Password') < 255
    ALTER TABLE [dbo].[User] ALTER COLUMN [Password] varchar(255) NOT NULL;
GO

-- Estado activo/inactivo para editar e inactivar (no se borra nada)
IF COL_LENGTH('dbo.Company', 'State') IS NULL
    ALTER TABLE [dbo].[Company] ADD [State] bit NOT NULL CONSTRAINT DF_Company_State DEFAULT 1;
IF COL_LENGTH('dbo.Subsidiary', 'State') IS NULL
    ALTER TABLE [dbo].[Subsidiary] ADD [State] bit NOT NULL CONSTRAINT DF_Subsidiary_State DEFAULT 1;
IF COL_LENGTH('dbo.Certificador', 'State') IS NULL
    ALTER TABLE [dbo].[Certificador] ADD [State] bit NOT NULL CONSTRAINT DF_Certificador_State DEFAULT 1;
GO
