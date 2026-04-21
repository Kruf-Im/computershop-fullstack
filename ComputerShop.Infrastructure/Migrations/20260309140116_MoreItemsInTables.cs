using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ComputerShop.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class MoreItemsInTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "CreatedAt", "Description", "IsDeleted", "MainImageId", "Name", "OldPrice", "Price", "Stock" },
                values: new object[,]
                {
                    { 1, 2, new DateTime(2026, 3, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), null, false, null, "Gigabyte RTX 3050 8GB WindForce OC", null, 12639.0, 15 },
                    { 2, 2, new DateTime(2026, 3, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), null, false, null, "Відеокарта Gigabyte RTX 5060 Ti 16GB AORUS AI BOX (GV-N506TIXEB-16GD) (GDDR7, 128 bit, PCI-E v5.0 x8)", 39999m, 37999.0, 5 }
                });

            migrationBuilder.InsertData(
                table: "SpecificationKeys",
                columns: new[] { "Id", "CategoryId", "CreatedAt", "Name" },
                values: new object[,]
                {
                    { 1, 2, new DateTime(2026, 2, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Обсяг пам'яті" },
                    { 2, 2, new DateTime(2026, 2, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Графічний чип" },
                    { 3, 3, new DateTime(2026, 2, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Кількість ядер" }
                });

            migrationBuilder.InsertData(
                table: "ProductSpecifications",
                columns: new[] { "Id", "CreatedAt", "ProductId", "SpecificationKeyId", "Value" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 3, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), 1, 1, "8GB" },
                    { 2, new DateTime(2026, 3, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), 2, 1, "16GB" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ProductSpecifications",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "ProductSpecifications",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "SpecificationKeys",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "SpecificationKeys",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "SpecificationKeys",
                keyColumn: "Id",
                keyValue: 1);
        }
    }
}
