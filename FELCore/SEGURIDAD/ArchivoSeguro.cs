using System;
using System.IO;
using System.Runtime.InteropServices;

namespace FELWPF.SEGURIDAD
{
    // Restringe un archivo de llaves a su dueno: 0600 en Linux/macOS, y en Windows solo SYSTEM y Administradores.
    public static class ArchivoSeguro
    {
        [DllImport("libc", EntryPoint = "chmod", SetLastError = true)]
        private static extern int chmod(string ruta, int modo);

        public static void RestringirAcceso(string ruta)
        {
            if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows))
            {
                RestringirWindows(ruta);
            }
            else
            {
                // 0600: solo el dueno puede leer y escribir
                if (chmod(ruta, 0x180) != 0)
                {
                    throw new IOException("No se pudo restringir el archivo " + ruta + " (chmod).");
                }
            }
        }

        private static void RestringirWindows(string ruta)
        {
            // Sin probar en Windows todavia (plan Fase 4, item 4): la ACL se fija al crear la llave.
            var info = new FileInfo(ruta);
            var seguridad = info.GetAccessControl();
            seguridad.SetAccessRuleProtection(true, false);
            foreach (System.Security.AccessControl.FileSystemAccessRule regla in seguridad.GetAccessRules(true, true, typeof(System.Security.Principal.SecurityIdentifier)))
            {
                seguridad.RemoveAccessRule(regla);
            }
            seguridad.AddAccessRule(new System.Security.AccessControl.FileSystemAccessRule(new System.Security.Principal.SecurityIdentifier(System.Security.Principal.WellKnownSidType.LocalSystemSid, null), System.Security.AccessControl.FileSystemRights.FullControl, System.Security.AccessControl.AccessControlType.Allow));
            seguridad.AddAccessRule(new System.Security.AccessControl.FileSystemAccessRule(new System.Security.Principal.SecurityIdentifier(System.Security.Principal.WellKnownSidType.BuiltinAdministratorsSid, null), System.Security.AccessControl.FileSystemRights.FullControl, System.Security.AccessControl.AccessControlType.Allow));
            info.SetAccessControl(seguridad);
        }
    }
}
