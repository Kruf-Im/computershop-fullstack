using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductUpdateDto
{
    [StringLength(200, MinimumLength = 5, ErrorMessage = "Назва товару має бути від 5 до 200 символів")]
    public string? Name { get; set; } = null!;
    [MaxLength(4000, ErrorMessage = "Опис товару не може перевищувати 4000 символів")]
    public string? Description { get; set; }
    [Range(0.01, double.MaxValue, ErrorMessage = "Ціна має бути більшою за 0")]
    public decimal? Price { get; set; }
    [Range(0, int.MaxValue, ErrorMessage = "Кількість товару не може бути від'ємною")]
    public int? Stock { get; set; }
    [Range(0, int.MaxValue, ErrorMessage = "Обрано некоректну категорію")]
    public int? CategoryId { get; set; }
    [MinLength(1, ErrorMessage = "Товар повинен мати хоча б 1 зображення")]
    [MaxLength(8, ErrorMessage = "Товар не може мати більше 8 зображень")]
    public List<string>? ImageURLs { get; set; } = null!;
    public List<SpecificationValueDTO>? ProductSpecifications { get; set; } = null!;
}