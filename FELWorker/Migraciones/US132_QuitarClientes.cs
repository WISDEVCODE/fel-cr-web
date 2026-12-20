using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace FELWorker.Migraciones
{
    [DbContext(typeof(FelDbContext))]
    [Migration("20261219120300_US132_QuitarClientes")]
    public partial class US132_QuitarClientes : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            foreach (var lote in ScriptsSql.Lotes("US_132")) migrationBuilder.Sql(lote);
        }

        // Los scripts son idempotentes y no se revierten
        protected override void Down(MigrationBuilder migrationBuilder) { }
    }
}
