using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductCreateDTO
{
    [Required(ErrorMessage = "Назва є обов'язковою")]
    [StringLength(200, MinimumLength = 5, ErrorMessage = "Назва товару має бути від 5 до 200 символів")]
    public string Name { get; set; } = String.Empty;
    public string? Description { get; set; }
    [Required(ErrorMessage = "Ціна є обов'язковою")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Ціна має бути більшою за 0")]
    public decimal Price { get; set; }
    [Required(ErrorMessage = "Кількість є обов'язковою")]
    [Range(0, int.MaxValue, ErrorMessage = "Кількість товару не може бути від'ємною")]
    public int Stock { get; set; }
    [Required(ErrorMessage = "Категорія є обов'язковою")]
    [Range(1, int.MaxValue)]
    public int CategoryId { get; set; }
    [Required(ErrorMessage = "Головне зображення є обов'язковим")]
    public string MainImageUrl { get; set; }
    public List<string> ImageUrls { get; set; } = new List<string>();
    public List<SpecificationValueDTO> Specifications { get; set; } = new List<SpecificationValueDTO>(); 
}