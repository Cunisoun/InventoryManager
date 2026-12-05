using InventoryManager.Api.Data;
using InventoryManager.Api.Domain;
using InventoryManager.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace InventoryManager.Api.Services;

// Product queries executions

public class InventoryService(AppDbContext database) : IInventoryService
{
    // Logic for searching and filtering products
    public async Task<List<ProductResponseDto>> GetProductsAsync(string? search, string? category, bool lowStockOnly)
    {
        var query = database.Products.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(product =>
                EF.Functions.ILike(product.Name, $"%{search}%") || 
                EF.Functions.ILike(product.Sku, $"%{search}%"));
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(product => product.Category == category);
        }

        if (lowStockOnly)
        {
            query = query.Where(product => product.QuantityInStock <= product.ReorderLevel);
        }

        var products = await query.OrderBy(product => product.Name).ToListAsync();
        return products.Select(MapToDto).ToList();
    }

    // Logic for fetching product by ID
    public async Task<ProductResponseDto?> GetProductByIdAsync(int id)
    {
        var product = await database.Products.AsNoTracking().FirstOrDefaultAsync(product => product.Id == id);
        return product is null ? null : MapToDto(product);
    }

    // Logic for creating products with an optional initial restock movement
    public async Task<ProductResponseDto> CreateProductAsync(CreateProductDto dto)
    {
        if (await database.Products.AnyAsync(product => product.Sku == dto.Sku))
            throw new InvalidOperationException($"A product with SKU '{dto.Sku}' already exists.");
        
        await using var transaction = await database.Database.BeginTransactionAsync();

        var product = new Product
        {
            Sku = dto.Sku.Trim(),
            Name = dto.Name.Trim(),
            Category = dto.Category.Trim(),
            UnitPrice = dto.UnitPrice,
            QuantityInStock = dto.InitialStock,
            ReorderLevel = dto.ReorderLevel,
            UpdatedAt = DateTime.UtcNow
        };

        database.Products.Add(product);
        await database.SaveChangesAsync();

        if (dto.InitialStock > 0)
        {
            database.StockMovements.Add(new StockMovement
            {
                ProductId = product.Id,
                Type = MovementType.Restock,
                QuantityDelta = dto.InitialStock,
                Note = "Initial inventory setup",
                CreatedAt = DateTime.UtcNow
            });
            await database.SaveChangesAsync();
        }
        await transaction.CommitAsync();
        return MapToDto(product);
    }

    // Logic for updating product details
    public async Task<ProductResponseDto?> UpdateProductAsync(int id, UpdateProductDto dto)
    {
        var product = await database.Products.FindAsync(id);
        if (product is null) return null;

        if (await database.Products.AnyAsync(product => product.Sku == dto.Sku && product.Id != id))
            throw new InvalidOperationException($"Another product already uses SKU '{dto.Sku}'.");

        product.Sku = dto.Sku.Trim();
        product.Name = dto.Name.Trim();
        product.Category = dto.Category.Trim();
        product.UnitPrice = dto.UnitPrice;
        product.ReorderLevel = dto.ReorderLevel;
        product.UpdatedAt = DateTime.UtcNow;

        await database.SaveChangesAsync();
        return MapToDto(product);
    }


    // Logic for deleting products
    public async Task<bool> DeleteProductAsync(int id)
    {
        var deleteCount = await database.Products.Where(product => product.Id == id).ExecuteDeleteAsync();
        return deleteCount > 0;
    }

    //Logics for dashboard data summary
    public async Task<StockMovementResponseDto> RecordStockMovementAsync(int productId, RecordMovementDto dto)
    {
        if (dto.QuantityDelta == 0)
            throw new InvalidOperationException("Quantity change cannot be zero.");
        
        await using var transaction = await database.Database.BeginTransactionAsync();

        var product = await database.Products.FindAsync(productId)
            ?? throw new KeyNotFoundException($"Product with ID {productId} was not found.");

        int newStock = product.QuantityInStock + dto.QuantityDelta;
        if (newStock < 0)
            throw new InvalidOperationException($"Insufficient stock. Current stock: {product.QuantityInStock}, requested change: {dto.QuantityDelta}.");
        
        product.QuantityInStock = newStock;
        product.UpdatedAt = DateTime.UtcNow;

        var movement = new StockMovement
        {
            ProductId = product.Id,
            Type = dto.Type,
            QuantityDelta = dto.QuantityDelta,
            Note = dto.Note,
            CreatedAt = DateTime.UtcNow  
        };

        database.StockMovements.Add(movement);
        await database.SaveChangesAsync();
        await transaction.CommitAsync();

        return new StockMovementResponseDto(
            movement.Id,
            product.Id,
            product.Sku,
            product.Name,
            movement.Type.ToString(),
            movement.QuantityDelta,
            movement.Note,
            movement.CreatedAt
        );
    }

    public async Task<List<StockMovementResponseDto>> GetMovementsAsync(int? productId)
    {
        var query = database.StockMovements
            .AsNoTracking()
            .Include(movement => movement.Product)
            .AsQueryable();

        if (productId.HasValue)
            query = query.Where(movement => movement.ProductId == productId.Value);

        return await query
            .OrderByDescending(movement => movement.CreatedAt)
            .Take(100)
            .Select(movement => new StockMovementResponseDto(
                movement.Id,
                movement.ProductId,
                movement.Product!.Sku,
                movement.Product.Name,
                movement.Type.ToString(),
                movement.QuantityDelta,
                movement.Note,
                movement.CreatedAt))
            .ToListAsync();
    }

    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync()
    {
        var products = await database.Products.AsNoTracking().ToListAsync();
        var recentMovement = await GetMovementsAsync(null);

        return new DashboardSummaryDto(
            TotalSkus: products.Count,
            TotalInventoryValue: products.Sum(product => product.UnitPrice * product.QuantityInStock),
            LowStockCount: products.Count(product => product.QuantityInStock > 0 && product.QuantityInStock <= product.ReorderLevel),
            OutOfStockCount: products.Count(product => product.QuantityInStock == 0),
            RecentMovements: recentMovement.Take(5).ToList()
        );
    }

    private static ProductResponseDto MapToDto(Product product)
    {
        string status = product.QuantityInStock == 0 ? "Out of Stock"
        : product.QuantityInStock <= product.ReorderLevel ? "Low Stock"
        : "In Stock";

        return new ProductResponseDto(
            product.Id, product.Sku, product.Name, product.Category, product.UnitPrice,
            product.QuantityInStock, product.ReorderLevel, status, product.UpdatedAt
        );
    }
}
