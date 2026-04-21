using System.ComponentModel.DataAnnotations;
using ComputerShop.Core.Enums;

namespace ComputerShop.Core.DTOs.Order;

public class OrderStatusUpdateDto
{
    [Required]
    public OrderStatus Status { get; set; }
    [RegularExpression(@"^\d{14}$", ErrorMessage = "Номер ТТН має містити 14 цифр")]
    public string? TrackingNumber { get; set; }
}