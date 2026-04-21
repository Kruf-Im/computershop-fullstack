using ComputerShop.Core.Enums;

namespace ComputerShop.Core.DTOs;

public class AdminOrderUpdateDTO
{
    public int Id { get; set; }
    public OrderStatus Status { get; set; }
}