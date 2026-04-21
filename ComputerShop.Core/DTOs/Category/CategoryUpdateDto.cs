using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class CategoryUpdateDto
{
    public int Id { get; set; }
    [Required(ErrorMessage = "Назва є обов'язковою")]
    [StringLength(50, MinimumLength = 3, ErrorMessage = "Назва має бути від 3 до 50 символів")]
    public string Name { get; set; }
    [Range(0, int.MaxValue)]
    public int? ParentCategoryId { get; set; }
}