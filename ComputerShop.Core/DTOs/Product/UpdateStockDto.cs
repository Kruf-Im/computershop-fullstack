using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class UpdateStockDto
{
    [Required]
    [Range(0, int.MaxValue, ErrorMessage = "Кількість товару на складі не може мати від'ємне значення")]
    public int Stock { get; set; }
}