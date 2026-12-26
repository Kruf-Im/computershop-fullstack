namespace ComputerShop.Core.DTOs;

public class ComparisonProductResponseDTO : ProductResponseDTO
{
    public int Stock { get; set; }
    public List<ProductSpecificationDto> ProductSpecifications { get; set; } = null!;
}