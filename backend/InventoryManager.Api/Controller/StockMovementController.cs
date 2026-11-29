using InventoryManager.Api.DTOs;
using InventoryManager.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManager.Api.Controller;

[ApiController]
[Route("api")]
public class StockMovementController(IInventoryService inventoryService) : ControllerBase
{
    [HttpPost("products/{productId:int}/movements")]
    public async Task<ActionResult<StockMovementResponseDto>> RecordMovement(int productId, RecordMovementDto dto)
    {
        var movement = await inventoryService.RecordStockMovementAsync(productId, dto);
        return Created($"api/movements/{movement.Id}", movement);
    }

    [HttpGet("movements")]
    public async Task<ActionResult<List<StockMovementResponseDto>>> GetMovements([FromQuery] int? productId)
    {
        var movements = await inventoryService.GetMovementsAsync(productId);
        return Ok(movements);
    }
}
