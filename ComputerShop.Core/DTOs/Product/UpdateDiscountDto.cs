using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class UpdateDiscountDto
{
    [Range(1, Double.MaxValue, ErrorMessage = "Акційна ціна має бути більшою від 0")]
    public decimal? DiscountedPrice { get; set; }
}