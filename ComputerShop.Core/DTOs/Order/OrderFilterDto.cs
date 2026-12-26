using System.ComponentModel.DataAnnotations;
using ComputerShop.Core.Enums;

namespace ComputerShop.Core.DTOs.Order;

public class OrderFilterDto
{
    public OrderStatus? Status { get; set; }
    public string? SortOrder { get; set; }
    [Range(1, int.MaxValue)] public int PageNumber { get; set; } = 1;
    [Range(1, 32)] public int PageSize { get; set; } = 20;
}