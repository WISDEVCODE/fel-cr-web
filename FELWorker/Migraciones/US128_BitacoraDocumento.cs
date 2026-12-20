using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace FELWorker.Migraciones
{
    [DbContext(typeof(FelDbContext))]
    [Migration("20261219120000_US128_BitacoraDocumento")]
    public partial class US128_BitacoraDocumento : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            foreach (var lote in ScriptsSql.Lotes("US_128")) migrationBuilder.Sql(lote);
        }

        // Los scripts son idempotentes y no se revierten
        protected override void Down(MigrationBuilder migrationBuilder) { }
    }
}
