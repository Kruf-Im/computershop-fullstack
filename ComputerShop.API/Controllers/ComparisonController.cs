using System.Security.Claims;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class ComparisonController : ControllerBase
{
    private readonly IComparisonService _comparisonService;

    public ComparisonController(IComparisonService comparisonService)
    {
        _comparisonService = comparisonService;
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<List<ComparisonProductResponseDTO>>> GetUserComparison()
    {
        int userId = GetUserId();
        var comparisonProducts = await _comparisonService.GetComparisonProductsAsync(userId);
        return Ok(comparisonProducts);
    }

    [HttpGet("ids")]
    [Authorize]
    public async Task<ActionResult<List<int>>> GetComparisonProductsIdsAsync()
    {
        int userId = GetUserId();
        return Ok(await _comparisonService.GetComparisonProductIdsAsync(userId));
    }

    [HttpPost("{productId}")]
    [Authorize]
    public async Task<ActionResult<List<int>>> Toggle(int productId)
    {
        int userId = GetUserId();
        var response = await _comparisonService.ToggleComparisonProductAsync(userId, productId);
        return Ok(response);
    }
    
    [HttpDelete]
    [Authorize]
    public async Task<IActionResult> Clear()
    {
        int userId = GetUserId();
        await _comparisonService.ClearComparisonProductsAsync(userId);
        return NoContent();
    }
    
    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (claim == null)
            throw new Exception("Unauthorized");
        return int.Parse(claim.Value);
    }
}