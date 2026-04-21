using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ReviewCreateDTO
{
    [Required]
    [StringLength(500, MinimumLength = 3, ErrorMessage = "Текст відгуку має бути від 3 до 500 символів")]
    public string Message { get; set; } = null!;
    [Required]
    [Range(1, 5)]
    public int Rating { get; set; }
    public int ProductId { get; set; }
}