using ComputerShop.Core.Enums;

namespace ComputerShop.Core.DTOs.Order;

public class OrderFilterDto
{
    public OrderStatus? Status { get; set; }
    public string? SortOrder { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}