using Microsoft.EntityFrameworkCore;

namespace FELWorker.Migraciones
{
    // Contexto sin entidades: EF solo lleva el historial de migraciones (__EFMigrationsHistory).
    // Las migraciones ejecutan los scripts SQL de database/Upgrade, incrustados en el ensamblado.
    public sealed class FelDbContext : DbContext
    {
        public FelDbContext(DbContextOptions<FelDbContext> opciones) : base(opciones) { }
    }
}
