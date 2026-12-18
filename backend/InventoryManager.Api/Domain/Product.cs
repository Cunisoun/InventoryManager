using System.ComponentModel.DataAnnotations;

namespace InventoryManager.Api.Domain;

public class Product
{
    public int Id { get; set; }
    [Required, MaxLength(50)] public string Sku { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Name { get; set; } = string.Empty;
    [Required, MaxLength(50)] public string Category { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public int QuantityInStock {get; set; }
    public int ReorderLevel { get; set; }
    public bool IsArchived { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    // Navigation property for audit trail
    public List<StockMovement> StockMovements { get; set;} = [];
}
