using FELWPF.SERVICE;
using System;
using System.Collections.Generic;
using System.Data;
using Microsoft.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FELWPF.DAO
{
    class DaoActions
    {
        // Consulta con parametros: el valor nunca se concatena al SQL
        public DataSet GetMSSqlDataFromQueryParametrizada(string query, params SqlParameter[] parametros)
        {
            DataSet ds = new DataSet("datos");
            var cn = DaoConnection.SqConnection();
            try
            {
                SqlCommand cmd = cn.CreateCommand();
                cmd.CommandType = CommandType.Text;
                cmd.CommandText = query;
                cmd.Parameters.AddRange(parametros);
                SqlDataAdapter da = new SqlDataAdapter(cmd);
                da.Fill(ds);
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("Base de datos", "[Codigo 002] " + "[Error en la consulta a base de datos] " + "[" + ex.Message + "]", "consulta parametrizada");
                throw new Exception("Codigo 002 " + "Error en la consulta a base de datos: " + ex.Message);
            }
            finally
            {
                cn.Close();
            }
            return ds;
        }

        // Escritura con parametros; devuelve el valor de la primera columna de la primera fila (p. ej. SCOPE_IDENTITY)
        public object EscalarParametrizado(string query, params SqlParameter[] parametros)
        {
            var cn = DaoConnection.SqConnection();
            try
            {
                using (SqlCommand cmd = cn.CreateCommand())
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.CommandText = query;
                    cmd.Parameters.AddRange(parametros);
                    return cmd.ExecuteScalar();
                }
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("Base de datos", "[Codigo 003] [Error en la escritura a base de datos] [" + ex.Message + "]", "escritura parametrizada");
                throw new Exception("Codigo 003 Error en la escritura a base de datos: " + ex.Message);
            }
            finally
            {
                cn.Close();
            }
        }

        public DataSet GetMSSqlDataFromQuery(string query)
        {
            DataSet ds = new DataSet("datos");
            var cn = DaoConnection.SqConnection();
            try
            {
                SqlCommand cmd = cn.CreateCommand();
                cmd.CommandType = CommandType.Text;
                cmd.CommandText = query;
                SqlDataAdapter da = new SqlDataAdapter(cmd);
                da.Fill(ds);
                cn.Close();
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("Base de datos", "[Codigo 002] " + "[Error en la consulta a base de datos] " + "[" + ex.Message + "]", query);
                throw new Exception("Codigo 002 " + "Error en la consulta a base de datos: " + ex.Message);
            }
            return ds;
        }
        public DataSet ExecuteMSSqlQuery(string query)
        {
            DataSet ds = new DataSet();
            DataTable dt = new DataTable();
            dt.Columns.Add("Success");
            dt.Columns.Add("Message");
            dt.Columns.Add("Afected");
            var cn = DaoConnection.SqConnection();
            try
            {
                SqlCommand cmd = cn.CreateCommand();
                cmd.CommandType = CommandType.Text;
                cmd.CommandText = query;

                var afected = cmd.ExecuteNonQuery();
                if (afected > 0)
                {
                    dt.Rows.Add(true, "", afected.ToString());
                }
                else
                {
                    HandleCgf.SaveLog("", "[Codigo 002] " + "[Error al ejecutar consulta en base de datos] [No identificado] ", query);
                    dt.Rows.Add(false, "Error no identificado", afected.ToString());
                }
                ds.Tables.Add(dt);
                cn.Close();
            }
            catch (Exception ex)
            {
                dt.Rows.Add(false, ex.Message, "0");
                ds.Tables.Add(dt);
                HandleCgf.SaveLog("Base de datos", "[Codigo 002] " + "[Error al ejecutar consulta en base de datos] " + "[" + ex.Message + "]", query);
                throw ex;
            }
            return ds;
        }
        public DataSet GetMSSqlDataFromSp(DaoProcedure procedure)
        {
            DataSet ds = new DataSet("datos");
            var cn = DaoConnection.SqConnection();
            SqlCommand cmd = cn.CreateCommand();
            try
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.CommandText = procedure.ProcedureName;
                if (procedure.Parameter != null)
                {
                    foreach (var item in procedure.Parameter)
                    {
                        cmd.Parameters.AddWithValue(item.Name, item.Value).DbType = item.Type;
                    }
                }
                SqlDataAdapter da = new SqlDataAdapter(cmd);
                da.Fill(ds);
                cn.Close();
            }
            catch (Exception ex)
            {
                cn.Close();
                string procedureQuery = "EXEC " + procedure.ProcedureName + " ";
                for (int i = 0; i < procedure.Parameter.Count; i++)
                {
                    if ((procedure.Parameter.Count - 1) > i)
                    {
                        procedureQuery = procedureQuery + procedure.Parameter[i].Name + " = '" + procedure.Parameter[i].Value + "',";
                    }
                    else if ((procedure.Parameter.Count - 1) == i)
                    {
                        procedureQuery = procedureQuery + procedure.Parameter[i].Name + " = '" + procedure.Parameter[i].Value + "';";
                    }
                }
                HandleCgf.SaveLog("Base de datos", "[Codigo 002] " + "[Error en la consulta a base de datos] " + "[" + ex.Message + "]", procedureQuery);
                throw new Exception("Codigo 002 " + "Error en la consulta");
            }
            return ds;
        }

    }
}
