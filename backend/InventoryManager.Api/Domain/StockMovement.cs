using System.ComponentModel.DataAnnotations;

namespace InventoryManager.Api.Domain;

public class StockMovement
{
    public int Id { get; set; }
    public int ProductId { get; set;}
    public Product? Product { get; set; }
    public MovementType Type { get; set; }

    // Positive for Restock (+1), negative for Sale (-1)
    public int QuantityDelta { get; set;}
    [MaxLength(250)] public string? Note { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
