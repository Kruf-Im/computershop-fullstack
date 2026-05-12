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
public class WishlistController : ControllerBase
{
    private readonly IWishlistService _wishlistService;
    public WishlistController(IWishlistService wishlistService)
    {
        _wishlistService = wishlistService;
    }
    [HttpGet]
    [Authorize]
    public async Task<ActionResult<List<ProductResponseDTO>>> GetUserWishlist()
    {
        int userId = GetUserId();
        var products = await _wishlistService.GetWishlistedProductsAsync(userId);
        return Ok(products);
    }

    [HttpGet("ids")]
    [Authorize]
    public async Task<ActionResult<List<int>>> GetWishlistedProductsIdsAsync()
    {
        int userId = GetUserId();
        return Ok(await _wishlistService.GetWishlistProductIdsAsync(userId));
    }

    [HttpPost("{productId}")]
    [Authorize]
    public async Task<ActionResult<List<int>>> Toggle(int productId)
    {
        int userId = GetUserId();
        var response = await _wishlistService.ToggleWishlistAsync(userId, productId);
        return Ok(response);
    }
    
    [HttpDelete]
    [Authorize]
    public async Task<IActionResult> Clear()
    {
        int userId = GetUserId();
        await _wishlistService.ClearWishlistAsync(userId);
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