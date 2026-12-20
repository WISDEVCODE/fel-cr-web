using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace FELWorker.Migraciones
{
    [DbContext(typeof(FelDbContext))]
    [Migration("20261219120100_US130_TablasFel")]
    public partial class US130_TablasFel : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            foreach (var lote in ScriptsSql.Lotes("US_130")) migrationBuilder.Sql(lote);
        }

        // Los scripts son idempotentes y no se revierten
        protected override void Down(MigrationBuilder migrationBuilder) { }
    }
}
