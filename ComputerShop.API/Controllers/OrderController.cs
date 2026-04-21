using System.Security.Claims;
using ComputerShop.Core.DTOs.Order;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrderController : ControllerBase
{
    private readonly IOrderService _orderService;
    public OrderController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetOrdersFiltered([FromQuery] OrderFilterDto filter)
    {
        try
        {
            int userId = GetUserId();
            var orders = await _orderService.GetUserOrdersAsync(userId, filter);
            return Ok(orders);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdmin([FromQuery] OrderFilterDto filter)
    {
        try
        {
            var orders = await _orderService.GetAllOrdersAsync(filter);
            return Ok(orders);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateOrder([FromBody] OrderCreateDto dto)
    {
        int userId = GetUserId();
        try
        {
            await _orderService.CreateOrderAsync(userId, dto);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("admin/{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateOrderStatusAsync(int id, [FromBody] OrderStatusUpdateDto dto)
    {
        try
        {
            await _orderService.UpdateOrderStatusAsync(id, dto);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> CancelOrder(int id)
    {
        int userId = GetUserId();
        try
        {
            await _orderService.CancelOrderAsync(id, userId);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (claim == null)
            throw new Exception("Unauthorized");
        return int.Parse(claim.Value);
    }
}