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
        return Ok(await _cartService.GetCart(User.GetUserId()));
    }
    
    [HttpGet("ids")]
    [Authorize]
    public async Task<ActionResult<List<int>>> GetCartIdsAsync()
    {
        return Ok(await _cartService.GetCartIdsAsync(User.GetUserId()));
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> AddToCart(int productId)
    {
        int count = await _cartService.AddToCartAsync(User.GetUserId(), productId);
        return Ok(count);
    }

    [HttpPut("{productId}")]
    [Authorize]
    public async Task<IActionResult> UpdateQuantity(int productId, [FromBody] int quantity)
    {
        int count = await _cartService.UpdateQuantityAsync(User.GetUserId(), productId, quantity);
        return Ok(count);
    }

    [HttpDelete("{productId}")]
    [Authorize]
    public async Task<IActionResult> RemoveFromCart(int productId)
    {
        int count = await _cartService.RemoveFromCartAsync(User.GetUserId(), productId);
        return Ok(count);
    }

    [HttpDelete]
    [Authorize]
    public async Task<IActionResult> ClearCart()
    {
        int count = await _cartService.ClearCartAsync(User.GetUserId());
        return Ok(count);
    }
    
    
}