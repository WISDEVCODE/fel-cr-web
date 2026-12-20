using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using Newtonsoft.Json;

namespace FELWPF.SERVICE
{
    public static class HandleCgf
    {
        private static readonly object _logLock = new object();

        // Las rutas de la configuracion y los subdirectorios se escriben con \ (Windows).
        // En otros sistemas se cambian al separador de la plataforma.
        public static string Ruta(string ruta)
        {
            return Path.DirectorySeparatorChar == '\\' ? ruta : ruta.Replace('\\', Path.DirectorySeparatorChar);
        }

        public static string GetLogPath()
        {
            var path = Configuracion.Valor("LogDirectory");
            return path;
        }

        public static string GetPDFPath()
        {
            var path = Configuracion.Valor("RutaPDF");
            return path;
        }

        public static ResponseModel<object> SaveCfg(string text, string path)
        {
            ResponseModel<object> response = new ResponseModel<object>();
            try
            {
                StreamWriter sw = new StreamWriter(path, false);
                sw.WriteLine(text.EncriptarDatos());
                sw.Close();
                response.Success = true;

            }
            catch (Exception ex)
            {
                response.Message = ex.Message;
                response.Success = false;
            }
            return response;
        }
        public static string ReadCfg(string path)
        {
            string line = string.Empty;
            try
            {
                StreamReader sr = new StreamReader(path);
                line = sr.ReadToEnd();
                sr.Close();
            }
            catch (Exception ex)
            {
                throw ex;
            }
            return line.DesencriptarDatos();
        }
        public static bool CfgExists(string path)
        {
            return File.Exists(path);
        }

        public static String GetTimestamp(DateTime value)
        {
            return value.ToString("yyyyMMdd");
        }
        public static void SaveLog(string type, string description, string consulta)
        {
            try
            {
                lock (_logLock)
                {
                    String timeStamp = GetTimestamp(DateTime.Now);
                    LogModel logModel = new LogModel();
                    logModel.Date = DateTime.Now.ToString();
                    logModel.Type = type;
                    logModel.Description = description;
                    logModel.Consulta = consulta;
                    string path = GetLogPath();
                    Directory.CreateDirectory(Ruta(path + @"\Logs"));
                    using (StreamWriter sw = File.AppendText(Ruta(path + @"\Logs\Log" + timeStamp + ".log")))
                    {
                        sw.WriteLine(JsonConvert.SerializeObject(logModel));
                    }
                }
            }
            catch (Exception)
            {
                // El log es best-effort: si no se puede escribir (ruta, permisos, config) no debe tumbar la app
            }
        }
        public static void SaveLog(string type, string description)
        {
            try
            {
                lock (_logLock)
                {
                    String timeStamp = GetTimestamp(DateTime.Now);
                    LogModel logModel = new LogModel();
                    logModel.Date = DateTime.Now.ToString();
                    logModel.Type = type;
                    logModel.Description = description;
                    string path = GetLogPath();
                    Directory.CreateDirectory(Ruta(path + @"\Logs"));
                    using (StreamWriter sw = File.AppendText(Ruta(path + @"\Logs\Log" + timeStamp + ".log")))
                    {
                        sw.WriteLine(JsonConvert.SerializeObject(logModel));
                    }
                }
            }
            catch (Exception)
            {
                // El log es best-effort: si no se puede escribir (ruta, permisos, config) no debe tumbar la app
            }
        }
        public static string ReadLog(string path)
        {
            string line = string.Empty;
            try
            {
                if (File.Exists(path))
                {
                    StreamReader sr = new StreamReader(path);
                    line = sr.ReadToEnd();
                    sr.Close();
                }
            }
            catch (Exception ex)
            {
                throw ex;
            }
            return line;
        }
        public static ResponseModel<object> SaveXml(string xml, string path, string name)
        {
            ResponseModel<object> response = new ResponseModel<object>();
            try
            {
                StreamWriter sw = new StreamWriter(Ruta(path) + name, false);
                sw.WriteLine(xml);
                sw.Close();
                response.Success = true;

            }
            catch (Exception ex)
            {
                response.Message = ex.Message;
                response.Success = false;
            }
            return response;
        }

        public static ResponseModel<object> SavePdf(string pdf, string path, string name)
        {
            ResponseModel<object> response = new ResponseModel<object>();
            try
            {
                string pathDocName = System.IO.Path.Combine(Ruta(path), name + ".pdf");
                File.WriteAllBytes(pathDocName, Convert.FromBase64String(pdf));
                response.Success = true;

            }
            catch (Exception ex)
            {
                response.Message = ex.Message;
                response.Success = false;
            }
            return response;
        }

    }
}
