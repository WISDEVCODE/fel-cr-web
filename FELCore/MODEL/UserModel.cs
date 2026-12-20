using System;
using System.Data;
using FELWPF.DAO;
using FELWPF.SERVICE;
using Microsoft.Data.SqlClient;

namespace FELWPF.MODEL
{
    // Usuario para el inicio de sesion (tablas legacy User y Role)
    public class UserModel
    {
        public string Id { get; set; }
        public string RoleId { get; set; }
        public string RoleName { get; set; }
        public string UserName { get; set; }
        public string Password { get; set; }
        public string Nombre { get; set; }
        public bool Estado { get; set; }
        public bool RoleEstado { get; set; }

        public ResponseModel<UserModel> GetUserByUserName(string userName)
        {
            var res = new ResponseModel<UserModel>();
            try
            {
                DataTable dt = new DaoActions().GetMSSqlDataFromQueryParametrizada(
                    "SELECT u.Id, u.IdRole, u.UserName, u.Password, u.FullName, u.State, r.Name AS RoleName, r.State AS RoleEstado " +
                    "FROM [dbo].[User] u LEFT JOIN [dbo].[Role] r ON r.Id = u.IdRole WHERE u.UserName = @UserName",
                    new SqlParameter("@UserName", userName)).Tables[0];
                if (dt.Rows.Count > 0)
                {
                    var f = dt.Rows[0];
                    res.Object = new UserModel
                    {
                        Id = f["Id"].ToString(),
                        RoleId = f["IdRole"] == DBNull.Value ? null : f["IdRole"].ToString(),
                        RoleName = f["RoleName"]?.ToString(),
                        UserName = f["UserName"].ToString(),
                        Password = f["Password"].ToString(),
                        Nombre = f["FullName"]?.ToString(),
                        Estado = Convert.ToBoolean(f["State"]),
                        RoleEstado = f["RoleEstado"] != DBNull.Value && Convert.ToBoolean(f["RoleEstado"]),
                    };
                }
                res.Success = true;
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "[UserModel.GetUserByUserName] " + ex.Message);
                res.Success = false;
                res.Message = ex.Message;
            }
            return res;
        }
    }
}
