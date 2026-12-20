using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using FELWPF.DAO;
using FELWPF.SERVICE;
using Microsoft.Data.SqlClient;

namespace FELWPF.MODEL
{
    // Documento para el monitor. Lee la tabla legacy Document con sus empresas, sucursales y certificadores.
    public class TransactionModel
    {
        public string Id { get; set; }
        public string IdEmpresa { get; set; }
        public string NombreEmpresa { get; set; }
        public string IdEstablecimiento { get; set; }
        public string NombreEstablecimiento { get; set; }
        public string DoctoInterno { get; set; }
        public string DocumentType { get; set; }
        public string UUID { get; set; }
        public string Number { get; set; }
        public string Reason { get; set; }
        public string Serie { get; set; }
        public string Estatus { get; set; }
        public string Certificador { get; set; }
        public string btnPDF { get; set; }
        public string btnAnulacion { get; set; }
        public bool btnReintentar { get; set; }
        public bool btnReason { get; set; }
        public string btnDescartar { get; set; }

        // Estados del documento: PENDIENTE, EN-PROCESO, ACEPTADO, RECHAZADO, DESCARTADO, ANULADO
        private const string SelectDocumentos =
            "SELECT d.Id, d.CompanyId AS IdEmpresa, c.Name AS NombreEmpresa, d.SubsidiaryId AS IdEstablecimiento, s.EstablishmentName AS NombreEstablecimiento, " +
            "d.SAEDocumentId AS DoctoInterno, d.DocumentType AS TipoDoc, d.UUID, d.SAENumber AS Numero, d.SAESerial AS Serie, d.Result AS Resultado, " +
            "cert.Name AS Certificador, d.Status AS Estatus " +
            "FROM [dbo].[Document] d " +
            "INNER JOIN [dbo].[Company] c ON c.Id = d.CompanyId " +
            "INNER JOIN [dbo].[Subsidiary] s ON s.Id = d.SubsidiaryId " +
            "INNER JOIN [dbo].[Certificador] cert ON cert.Id = c.IdCertificador ";

        public async Task<ResponseModel<List<TransactionModel>>> GetTransactions(string idRole)
        {
            var res = new ResponseModel<List<TransactionModel>>();
            try
            {
                var permisos = PermisosRol(idRole);
                var tabla = new DaoActions().GetMSSqlDataFromQueryParametrizada(SelectDocumentos + "ORDER BY d.Id DESC").Tables[0];
                res.Object = tabla.AsEnumerable().Select(f => Mapear(f, permisos)).ToList();
                res.Success = true;
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "[TransactionModel.GetTransactions] " + ex.Message);
                res.Message = ex.Message;
                res.Success = false;
            }
            return res;
        }

        // Acciones del monitor sobre un documento. Solo cambian desde los estados permitidos.
        public ResponseModel<object> AccionTransaction(string accion, TransactionModel model)
        {
            var res = new ResponseModel<object>();
            var dao = new DaoActions();
            int filas;
            switch (accion)
            {
                case "Reintentar":
                    filas = Convert.ToInt32(dao.EscalarParametrizado(
                        "UPDATE [dbo].[Document] SET Status = 'PENDIENTE', Result = NULL WHERE Id = @Id AND Status IN ('RECHAZADO', 'EN-PROCESO'); SELECT @@ROWCOUNT;",
                        new SqlParameter("@Id", Convert.ToInt32(model.Id))));
                    break;
                case "Descartar":
                    filas = Convert.ToInt32(dao.EscalarParametrizado(
                        "UPDATE [dbo].[Document] SET Status = 'DESCARTADO' WHERE Id = @Id AND Status IN ('PENDIENTE', 'RECHAZADO'); SELECT @@ROWCOUNT;",
                        new SqlParameter("@Id", Convert.ToInt32(model.Id))));
                    break;
                default:
                    res.Success = false;
                    res.Message = "Accion desconocida: " + accion;
                    return res;
            }
            res.Success = filas > 0;
            res.Message = res.Success ? "Accion aplicada." : "La accion no aplica al estado actual del documento.";
            return res;
        }

        private static (bool Anular, bool Descartar) PermisosRol(string idRole)
        {
            if (!int.TryParse(idRole, out var id)) return (false, false);
            var dt = new DaoActions().GetMSSqlDataFromQueryParametrizada(
                "SELECT CanCancel, CanDiscard FROM [dbo].[Role] WHERE Id = @Id", new SqlParameter("@Id", id)).Tables[0];
            if (dt.Rows.Count == 0) return (false, false);
            return (Convert.ToBoolean(dt.Rows[0]["CanCancel"]), Convert.ToBoolean(dt.Rows[0]["CanDiscard"]));
        }

        private static TransactionModel Mapear(DataRow f, (bool Anular, bool Descartar) permisos)
        {
            var estatus = f["Estatus"].ToString();
            var uuid = f["UUID"] == DBNull.Value ? string.Empty : f["UUID"].ToString();
            return new TransactionModel
            {
                Id = f["Id"].ToString(),
                IdEmpresa = f["IdEmpresa"].ToString(),
                NombreEmpresa = f["NombreEmpresa"].ToString(),
                IdEstablecimiento = f["IdEstablecimiento"].ToString(),
                NombreEstablecimiento = f["NombreEstablecimiento"].ToString(),
                DoctoInterno = f["DoctoInterno"].ToString(),
                DocumentType = f["TipoDoc"].ToString(),
                UUID = uuid,
                Number = f["Numero"].ToString(),
                Serie = f["Serie"].ToString(),
                Reason = f["Resultado"] == DBNull.Value ? string.Empty : f["Resultado"].ToString(),
                Certificador = f["Certificador"].ToString(),
                Estatus = estatus,
                btnPDF = uuid.Length > 0 ? "Visible" : "Hidden",
                btnAnulacion = permisos.Anular && estatus == "ACEPTADO" ? "Visible" : "Hidden",
                btnDescartar = permisos.Descartar && (estatus == "PENDIENTE" || estatus == "RECHAZADO") ? "Visible" : "Hidden",
                btnReintentar = estatus == "RECHAZADO" || estatus == "EN-PROCESO",
                btnReason = estatus == "RECHAZADO",
            };
        }
    }
}
