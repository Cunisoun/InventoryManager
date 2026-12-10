using InventoryManager.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManager.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext database)
    {
        if (await database.Products.AnyAsync()) return;

        var products = new List<Product>
        {
            new() { Sku = "SKU-1001",
                    Name = "Wireless Barcode Scanner",
                    Category = "Hardware",
                    UnitPrice = 49.99m,
                    QuantityInStock = 18,
                    ReorderLevel = 5 },
            new() { Sku = "SKU-1002",
                    Name = "Thermal Receipt Paper (50 rolls)",
                    Category = "Supplies",
                    UnitPrice = 34.99m,
                    QuantityInStock = 4,
                    ReorderLevel = 10 },
            new() { Sku = "SKU-1003",
                    Name = "USB-C POS Stand",
                    Category = "Hardware",
                    UnitPrice = 89.99m,
                    QuantityInStock = 0,
                    ReorderLevel = 3 }
        };

        foreach (var product in products.Where(product => product.QuantityInStock > 0))
        {
            product.StockMovements.Add(new StockMovement
            {
                Type = MovementType.Restock,
                QuantityDelta = product.QuantityInStock,
                Note = "Initial inventory setup",
                CreatedAt = DateTime.UtcNow
            });
        }

        database.Products.AddRange(products);
        await database.SaveChangesAsync();
    }
}
