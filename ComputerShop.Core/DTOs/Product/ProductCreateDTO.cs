using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductCreateDTO
{
    [Required(ErrorMessage = "Назва є обов'язковою")]
    [StringLength(200, MinimumLength = 5, ErrorMessage = "Назва товару має бути від 5 до 200 символів")]
    public string Name { get; set; } = String.Empty;
    [MaxLength(4000, ErrorMessage = "Опис товару не може перевищувати 4000 символів")]
    public string? Description { get; set; }
    [Required(ErrorMessage = "Ціна є обов'язковою")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Ціна має бути більшою за 0")]
    public decimal Price { get; set; }
    [Required(ErrorMessage = "Кількість є обов'язковою")]
    [Range(0, int.MaxValue, ErrorMessage = "Кількість товару не може бути від'ємною")]
    public int Stock { get; set; }
    [Required(ErrorMessage = "Категорія є обов'язковою")]
    [Range(0, int.MaxValue, ErrorMessage = "Обрано некоректну категорію")]
    public int CategoryId { get; set; }
    [Required(ErrorMessage = "Зображення є обов'язковими")]
    [MinLength(1, ErrorMessage = "Товар повинен мати хоча б 1 зображення")]
    [MaxLength(8, ErrorMessage = "Товар не може мати більше 8 зображень")]
    public List<string> ImageUrls { get; set; } = new List<string>();
    public List<SpecificationValueDTO> Specifications { get; set; } = new List<SpecificationValueDTO>(); 
}