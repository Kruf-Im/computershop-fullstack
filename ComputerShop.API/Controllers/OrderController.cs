using System.Security.Claims;
using ComputerShop.API.Extensions;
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
            var orders = await _orderService.GetUserOrdersAsync(User.GetUserId(), filter);
            return Ok(orders);
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdmin([FromQuery] OrderFilterDto filter)
    {
        var orders = await _orderService.GetAllOrdersAsync(filter);
        return Ok(orders);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateOrder([FromBody] OrderCreateDto dto)
    {
        await _orderService.CreateOrderAsync(User.GetUserId(), dto);
        return Ok();
    }

    [HttpPatch("admin/{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateOrderStatusAsync(int id, [FromBody] OrderStatusUpdateDto dto)
    {
        await _orderService.UpdateOrderStatusAsync(id, dto);
        return Ok();
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> CancelOrder(int id)
    {
        await _orderService.CancelOrderAsync(id, User.GetUserId());
        return NoContent();
    }
}