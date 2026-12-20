using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FELWPF.MODEL
{
    public class AspelClientModel
    {
        public string Clave { get; set; }
        public string Nombre { get; set; }
        public string Direccion { get; set; }
        public string NIT { get; set; }
        public string Telefono { get; set; }
        public string Correo { get; set; }

        public AspelClientModel()
        {
        }

        public AspelClientModel(string clave, string nombre, string direccion, string nit)
        {
            this.Clave = clave;
            this.Nombre = nombre;
            this.Direccion = direccion;
            this.NIT = nit;
        }

        public AspelClientModel(string clave, string nombre, string direccion, string nit, string telefono, string correo)
        {
            this.Clave = clave;
            this.Nombre = nombre;
            this.Direccion = direccion;
            this.NIT = nit;
            this.Telefono = telefono;
            this.Correo = correo;
        }
    }
}
