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
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }
    
    [HttpGet]
    [Authorize]
    public async Task<ActionResult<CartResponseDTO>> GetAll()
    {
        int currentUserId = GetUserId();
        return Ok(await _cartService.GetCart(currentUserId));
    }
    
    [HttpGet("ids")]
    [Authorize]
    public async Task<ActionResult<List<int>>> GetCartIdsAsync()
    {
        int userId = GetUserId();
        return Ok(await _cartService.GetCartIdsAsync(userId));
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> AddToCart(int productId)
    {
        int userId = GetUserId();
        int count = await _cartService.AddToCartAsync(userId, productId);
        return Ok(count);
    }

    [HttpPut("{productId}")]
    [Authorize]
    public async Task<IActionResult> UpdateQuantity(int productId, [FromBody] int quantity)
    {
        int userId = GetUserId();
        int count = await _cartService.UpdateQuantityAsync(userId, productId, quantity);
        return Ok(count);
    }

    [HttpDelete("{productId}")]
    [Authorize]
    public async Task<IActionResult> RemoveFromCart(int productId)
    {
        int userId = GetUserId();
        int count = await _cartService.RemoveFromCartAsync(userId, productId);
        return Ok(count);
    }

    [HttpDelete]
    [Authorize]
    public async Task<IActionResult> ClearCart()
    {
        int userId = GetUserId();
        int count = await _cartService.ClearCartAsync(userId);
        return Ok(count);
    }
    
    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (claim == null)
            throw new Exception("Unauthorized");
        return int.Parse(claim.Value);
    }
}