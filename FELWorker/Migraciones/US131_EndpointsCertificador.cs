using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace FELWorker.Migraciones
{
    [DbContext(typeof(FelDbContext))]
    [Migration("20261219120200_US131_EndpointsCertificador")]
    public partial class US131_EndpointsCertificador : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            foreach (var lote in ScriptsSql.Lotes("US_131")) migrationBuilder.Sql(lote);
        }

        // Los scripts son idempotentes y no se revierten
        protected override void Down(MigrationBuilder migrationBuilder) { }
    }
}
