using System.ComponentModel.DataAnnotations;

namespace InventoryManager.Api.DTOs;

public record ProductResponseDto(
    int Id,
    string Sku,
    string Name,
    string Category,
    decimal UnitPrice,
    int QuantityInStock,
    int ReorderLevel,
    string StockStatus,
    DateTime UpdatedAt
);

public record CreateProductDto(
    [Required, StringLength(50)] string Sku,
    [Required, StringLength(100)] string Name,
    [Required, StringLength(50)] string Category,
    [Range(0.01, 1000000)] decimal UnitPrice,
    [Range(0, 1000000)] int InitialStock,
    [Range(0, 100000)] int ReorderLevel
);

public record UpdatePruductDto(
    [Required, StringLength(50)] string Sku,
    [Required, StringLength(100)] string Name,
    [Required, StringLength(50)] string Category,
    [Range(0.01, 1000000)] decimal UnitPrice,
    [Range(0, 100000)] int ReorderLevel
);
