using System;
using System.Collections.Generic;
using System.Data;
using System.Text.RegularExpressions;
using FELWPF.DAO;
using FELWPF.MODEL;
using Microsoft.Data.SqlClient;

namespace FELWPF.SERVICE
{
    // Consulta de clientes en la base de Aspel SAE de cada empresa (tabla CLIE + sufijo).
    // El nombre de la base y el sufijo no son parametros de SQL: se validan contra una lista estricta antes de armar el nombre.
    public static class SaeClientes
    {
        private static readonly Regex NombreBase = new Regex(@"^[A-Za-z0-9_]{1,128}$");
        private static readonly Regex Sufijo = new Regex(@"^[0-9]{2}$");

        public static ResponseModel<List<AspelClientModel>> BuscarPorRfc(string rfc, string baseDatos, string sufijo)
        {
            var res = new ResponseModel<List<AspelClientModel>> { Object = new List<AspelClientModel>() };
            if (!Validar(baseDatos, sufijo, out var error))
            {
                res.Message = error;
                return res;
            }
            try
            {
                var sql = $"SELECT LTRIM(RTRIM(CLAVE)) AS CLAVE, LTRIM(RTRIM(NOMBRE)) AS NOMBRE, LTRIM(RTRIM(RFC)) AS RFC, LTRIM(RTRIM(CALLE)) AS CALLE FROM [{baseDatos}].[dbo].[CLIE{sufijo}] WHERE RFC = @Rfc";
                var dt = new DaoActions().GetMSSqlDataFromQueryParametrizada(sql, new SqlParameter("@Rfc", rfc)).Tables[0];
                foreach (DataRow f in dt.Rows)
                {
                    res.Object.Add(new AspelClientModel
                    {
                        Clave = f["CLAVE"].ToString(),
                        Nombre = f["NOMBRE"].ToString(),
                        Direccion = f["CALLE"].ToString(),
                        NIT = f["RFC"].ToString(),
                    });
                }
                res.Success = res.Object.Count > 0;
                res.Message = res.Success ? $"Se encontraron {res.Object.Count} cliente(s) en SAE." : "Cliente no encontrado en SAE.";
            }
            catch (Exception ex)
            {
                res.Success = false;
                res.Message = "Error al buscar cliente en SAE: " + ex.Message;
            }
            return res;
        }

        private static bool Validar(string baseDatos, string sufijo, out string error)
        {
            error = null;
            if (string.IsNullOrEmpty(baseDatos) || !NombreBase.IsMatch(baseDatos)) error = "El nombre de la base de SAE no es valido.";
            else if (string.IsNullOrEmpty(sufijo) || !Sufijo.IsMatch(sufijo)) error = "El sufijo de tablas de SAE debe ser de dos digitos.";
            return error == null;
        }
    }
}
