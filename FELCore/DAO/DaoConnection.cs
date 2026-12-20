using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using Microsoft.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FELWPF.DAO
{
    class DaoConnection
    {
        public static SqlConnection SqConnection()
        {
            var cn = Connection();
            try
            {
                cn.Open();
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("Base de datos", "[Codigo 001] " + "[Error de conectividad en base de datos FELCR] " + "[" + ex.Message + "]");
                throw new Exception("Error al conectarse con la base de datos FELCR", ex);
            }

            return cn;
        }

        private static SqlConnection Connection()
        {
            ConfigurationModel _configurationModel = new ConfigurationModel();
            var response = _configurationModel.GetConfiguration();
            var json = HandleCgf.ReadCfg(_configurationModel.path);
            _configurationModel = JsonConvert.DeserializeObject<ConfigurationModel>(json);
            string connection = string.Empty;
            connection = @"Server=" + _configurationModel.Key.Instancia.DesencriptarDatos() + ";Database=FELCR;User Id=" + _configurationModel.User + "; Password=" + _configurationModel.Password + "; Timeout=5;TrustServerCertificate=True;";
            return new SqlConnection(connection);
        }
        public string Sistema()
        {
            ConfigurationModel _configurationModel = new ConfigurationModel();
            var json = HandleCgf.ReadCfg(_configurationModel.path);
            _configurationModel = JsonConvert.DeserializeObject<ConfigurationModel>(json);
            return _configurationModel.Key.Sistema;
        }
    }
}
