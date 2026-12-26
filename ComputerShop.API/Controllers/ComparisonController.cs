using System.Security.Claims;
using ComputerShop.API.Extensions;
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
        var comparisonProducts = await _comparisonService.GetComparisonProductsAsync(User.GetUserId());
        return Ok(comparisonProducts);
    }

    [HttpGet("ids")]
    [Authorize]
    public async Task<ActionResult<List<int>>> GetComparisonProductsIdsAsync()
    {
        return Ok(await _comparisonService.GetComparisonProductIdsAsync(User.GetUserId()));
    }

    [HttpPost("{productId}")]
    [Authorize]
    public async Task<ActionResult<List<int>>> Toggle(int productId)
    {
        var response = await _comparisonService.ToggleComparisonProductAsync(User.GetUserId(), productId);
        return Ok(response);
    }
    
    [HttpDelete]
    [Authorize]
    public async Task<IActionResult> Clear()
    {
        await _comparisonService.ClearComparisonProductsAsync(User.GetUserId());
        return NoContent();
    }

}