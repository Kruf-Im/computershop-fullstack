using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Order;
using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IOrderService
{
    public Task<PagedResponseDto<OrderResponseDto>> GetUserOrdersAsync(int userId, OrderFilterDto filter);
    public Task<PagedResponseDto<OrderResponseDto>> GetAllOrdersAsync(OrderFilterDto filter);
    public Task CreateOrderAsync(int userId, OrderCreateDto dto);
    public Task UpdateOrderStatusAsync(int orderId, OrderStatusUpdateDto dto);
    public Task CancelOrderAsync(int orderId, int userId);
}