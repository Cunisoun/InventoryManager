using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace InventoryManager.Api.Data.Migrations;

/// <inheritdoc />
public partial class _20261209110641_ArchiveProducts : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_StockMovements_Products_ProductId",
            table: "StockMovements");

        migrationBuilder.AddColumn<bool>(
            name: "IsArchived",
            table: "Products",
            type: "boolean",
            nullable: false,
            defaultValue: false);

        migrationBuilder.AddForeignKey(
            name: "FK_StockMovements_Products_ProductId",
            table: "StockMovements",
            column: "ProductId",
            principalTable: "Products",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);

        migrationBuilder.Sql(
            """
            INSERT INTO "StockMovements"
                ("ProductId", "Type", "QuantityDelta", "Note", "CreatedAt")
            SELECT product."Id",
                   'Restock',
                   product."QuantityInStock" - COALESCE(SUM(movement."QuantityDelta"), 0),
                   'Opening stock balance captured by migration',
                   CURRENT_TIMESTAMP
            FROM "Products" AS product
            LEFT JOIN "StockMovements" AS movement
                ON movement."ProductId" = product."Id"
            GROUP BY product."Id", product."QuantityInStock"
            HAVING product."QuantityInStock" -
                   COALESCE(SUM(movement."QuantityDelta"), 0) > 0;
            """);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(
            """
            DELETE FROM "StockMovements"
            WHERE "Note" = 'Opening stock balance captured by migration';
            """);

        migrationBuilder.DropForeignKey(
            name: "FK_StockMovements_Products_ProductId",
            table: "StockMovements");

        migrationBuilder.DropColumn(
            name: "IsArchived",
            table: "Products");

        migrationBuilder.AddForeignKey(
            name: "FK_StockMovements_Products_ProductId",
            table: "StockMovements",
            column: "ProductId",
            principalTable: "Products",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade);
    }
}
