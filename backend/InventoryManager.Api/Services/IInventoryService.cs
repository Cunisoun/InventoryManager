using InventoryManager.Api.DTOs;

namespace InventoryManager.Api.Services;

public interface IInventoryService
{
    // Table Interface Filtering
    Task<List<ProductResponseDto>> GetProductsAsync(string? search, string? category, bool lowStockOnly);

    // Read data from Products database table
    Task<ProductResponseDto?> GetProductByIdAsync(int id);

    // Writes new row of data in Products database table
    Task<ProductResponseDto> CreateProductAsync(CreateProductDto dto);
    Task<ProductResponseDto?> UpdateProductAsync(int id, UpdateProductDto dto);

    // Deletes a row from the Products database table
    Task<bool> DeleteProductAsync(int id);

    // Writes new rows in both Products and Stockmovement database table
    Task<StockMovementResponseDto> RecordStockMovementAsync(int productId, RecordMovementDto dto);

    // Reads history from StockMovements database table
    Task<List<StockMovementResponseDto>> GetMovementsAsync(int? productId);
    Task<StockMovementResponseDto?> GetMovementByIdAsync(int id);

    // Reads and add up data across the database for the dasboard interface
    Task<DashboardSummaryDto> GetDashboardSummaryAsync();
}
