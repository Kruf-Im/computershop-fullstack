using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductDetailsDto : ProductResponseDTO
{
    public string? Description { get; set; }
    public int Stock { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime CreatedAt { get; set; }
    
    public List<CategoryDto> CategoryPath { get; set; } = null!;
    public List<string> ImageURLs { get; set; } = null!;
    public List<ProductSpecificationDto> ProductSpecifications { get; set; } = null!;
}