using System.ComponentModel.DataAnnotations;
using InventoryManager.Api.Domain;

namespace InventoryManager.Api.DTOs;

public record RecordMovementDto(
    [Required] MovementType Type,
    [Required] int QuantityDelta,
    [StringLength(250)] string? Note
);

public record StockMovementResponseDto(
    int Id,
    int ProductId,
    string ProductSku,
    string ProductName,
    string Type,
    int QuantityDelta,
    string? Note,
    DateTime CreatedAt
);

public record DashboardSummaryDto(
    int TotalSkus,
    decimal TotalInventoryValue,
    int LowStockCount,
    int OutOfStockCount,
    List<StockMovementResponseDto> RecentMovements
);
