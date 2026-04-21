using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ComparisonProductResponseDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }
    public int Stock { get; set; }
    public bool IsInStock { get; set; }
    public string MainImage { get; set; } = null!;
    [Range(0, 5)]
    public int Rating { get; set; }
    public int ReviewsCount { get; set; }
    
    public List<ProductSpecificationDto> ProductSpecifications { get; set; } = null!;
}