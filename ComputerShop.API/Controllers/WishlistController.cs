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
        var products = await _wishlistService.GetWishlistedProductsAsync(User.GetUserId());
        return Ok(products);
    }

    [HttpGet("ids")]
    [Authorize]
    public async Task<ActionResult<List<int>>> GetWishlistedProductsIdsAsync()
    {
        return Ok(await _wishlistService.GetWishlistProductIdsAsync(User.GetUserId()));
    }

    [HttpPost("{productId}")]
    [Authorize]
    public async Task<ActionResult<List<int>>> Toggle(int productId)
    {
        var response = await _wishlistService.ToggleWishlistAsync(User.GetUserId(), productId);
        return Ok(response);
    }
    
    [HttpDelete]
    [Authorize]
    public async Task<IActionResult> Clear()
    {
        await _wishlistService.ClearWishlistAsync(User.GetUserId());
        return NoContent();
    }

}