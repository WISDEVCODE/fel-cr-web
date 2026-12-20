-- US_132: Costa Rica no maneja consulta de clientes en SAE. Se quitan las banderas de cliente del rol.
-- Idempotente: quita la restriccion por defecto y luego la columna, solo si existen.
IF OBJECT_ID(N'dbo.DF_Role_CanQueryClients', N'D') IS NOT NULL
    ALTER TABLE [dbo].[Role] DROP CONSTRAINT [DF_Role_CanQueryClients];
IF COL_LENGTH('dbo.Role', 'CanQueryClients') IS NOT NULL
    ALTER TABLE [dbo].[Role] DROP COLUMN [CanQueryClients];
IF OBJECT_ID(N'dbo.DF_Role_CanCreateClients', N'D') IS NOT NULL
    ALTER TABLE [dbo].[Role] DROP CONSTRAINT [DF_Role_CanCreateClients];
IF COL_LENGTH('dbo.Role', 'CanCreateClients') IS NOT NULL
    ALTER TABLE [dbo].[Role] DROP COLUMN [CanCreateClients];
GO
