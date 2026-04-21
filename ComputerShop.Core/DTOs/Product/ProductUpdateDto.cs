using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductUpdateDto
{
    [Required(ErrorMessage = "Назва є обов'язковою")]
    [StringLength(200, MinimumLength = 5, ErrorMessage = "Назва товару має бути від 5 до 200 символів")]
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    [Required(ErrorMessage = "Ціна є обов'язковою")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Ціна має бути більшою за 0")]
    public decimal Price { get; set; }
    [Range(0.01, double.MaxValue, ErrorMessage = "Ціна має бути більшою за 0")]
    public decimal? OldPrice { get; set; }
    [Required(ErrorMessage = "Кількість є обов'язковою")]
    [Range(0, int.MaxValue, ErrorMessage = "Кількість товару не може бути від'ємною")]
    public int Stock { get; set; }
    [Required(ErrorMessage = "Категорія є обов'язковою")]
    [Range(1, int.MaxValue)]
    public int CategoryId { get; set; }
    
    public List<string> ImageURLs { get; set; } = null!;
    public List<ProductSpecificationDto> ProductSpecifications { get; set; } = null!;
}