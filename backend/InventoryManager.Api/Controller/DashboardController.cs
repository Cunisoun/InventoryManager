using InventoryManager.Api.DTOs;
using InventoryManager.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManager.Api.Controller;

[ApiController]
[Route("api/[controller]")]
public class DashboardController(IInventoryService inventoryService) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<ActionResult<DashboardSummaryDto>> GetSummary()
    {
        var summary = await inventoryService.GetDashboardSummaryAsync();
        return Ok(summary);
    }
}
