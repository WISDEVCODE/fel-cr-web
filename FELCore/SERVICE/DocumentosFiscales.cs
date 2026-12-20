using System;
using System.Data;
using FELWPF.DAO;
using Microsoft.Data.SqlClient;

namespace FELWPF.SERVICE
{
    /// <summary>
    /// Acceso a los documentos del ciclo de certificación: pendientes (FEL_GetPendings), líneas desde SAE (cusp_FEL_WIS),
    /// empresa y cambios de estado en la tabla Document. Todo va con parámetros.
    /// </summary>
    public sealed class DocumentosFiscales
    {
        private readonly DaoActions _dao = new DaoActions();

        public DataTable Pendientes()
        {
            return _dao.GetMSSqlDataFromQuery("EXEC dbo.FEL_GetPendings").Tables[0];
        }

        public DataTable EnProceso()
        {
            return _dao.GetMSSqlDataFromQuery(
                "SELECT Id, UUID FROM dbo.Document WHERE Status = 'EN-PROCESO' AND UUID IS NOT NULL ORDER BY Id").Tables[0];
        }

        /// <summary>Marca el documento como EN-PROCESO solo si sigue PENDIENTE. Devuelve false si otro ciclo ya lo tomó.</summary>
        public bool Reservar(long id)
        {
            var filas = Convert.ToInt32(_dao.EscalarParametrizado(
                "UPDATE dbo.Document SET Status = 'EN-PROCESO' WHERE Id = @Id AND Status = 'PENDIENTE'; SELECT @@ROWCOUNT;",
                new SqlParameter("@Id", id)));
            return filas == 1;
        }

        public DataRow Empresa(int companyId, int subsidiaryId)
        {
            var dt = _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT c.Name, c.Nit, c.Address, c.Municipality, c.Province, c.Phone, c.DBSAE, c.SuffixTable, c.State, " +
                "       s.EstablishmentCode, s.State AS SucursalActiva " +
                "FROM dbo.Company c INNER JOIN dbo.Subsidiary s ON s.CompanyId = c.Id " +
                "WHERE c.Id = @CompanyId AND s.Id = @SubsidiaryId",
                new SqlParameter("@CompanyId", companyId), new SqlParameter("@SubsidiaryId", subsidiaryId)).Tables[0];
            return dt.Rows.Count == 0 ? null : dt.Rows[0];
        }

        /// <summary>Líneas del documento según cusp_FEL_WIS. Si el procedimiento rechaza el documento, la excepción trae el motivo.</summary>
        public DataTable Lineas(int companyId, int subsidiaryId, string numero, string baseDatos, string sufijo)
        {
            return _dao.GetMSSqlDataFromQueryParametrizada(
                "EXEC dbo.cusp_FEL_WIS @pCompanyId = @CompanyId, @pSubsidiaryId = @SubsidiaryId, @pNumber = @Numero, " +
                "@pSerial = NULL, @pDocumentType = 'FACT', @pDataBase = @Base, @pSuffix = @Sufijo",
                new SqlParameter("@CompanyId", companyId), new SqlParameter("@SubsidiaryId", subsidiaryId),
                new SqlParameter("@Numero", numero), new SqlParameter("@Base", baseDatos), new SqlParameter("@Sufijo", sufijo)).Tables[0];
        }

        public void Estado(long id, string estado, string resultado, string uuid = null, string firmado = null, string urlPdf = null)
        {
            _dao.EscalarParametrizado(
                "UPDATE dbo.Document SET Status = @Estado, Result = @Resultado, " +
                "UUID = COALESCE(@Uuid, UUID), Sign = COALESCE(@Firmado, Sign), url_pdf = COALESCE(@UrlPdf, url_pdf) WHERE Id = @Id; SELECT 1;",
                new SqlParameter("@Estado", estado),
                new SqlParameter("@Resultado", (object)resultado ?? DBNull.Value),
                new SqlParameter("@Uuid", (object)uuid ?? DBNull.Value),
                new SqlParameter("@Firmado", (object)firmado ?? DBNull.Value),
                new SqlParameter("@UrlPdf", (object)urlPdf ?? DBNull.Value),
                new SqlParameter("@Id", id));
        }
    }
}
