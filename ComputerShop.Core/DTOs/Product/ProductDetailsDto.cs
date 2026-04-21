using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductDetailsDto
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }
    public int Stock { get; set; }
    public bool IsInStock { get; set; }
    [Range(0, 5)]
    public int Rating { get; set; }
    public int ReviewsCount { get; set; }
    
    public List<CategorySimpleDTO> CategoryPath { get; set; } = null!;
    public List<string> ImageURLs { get; set; } = null!;
    public List<ProductSpecificationDto> ProductSpecifications { get; set; } = null!;
}