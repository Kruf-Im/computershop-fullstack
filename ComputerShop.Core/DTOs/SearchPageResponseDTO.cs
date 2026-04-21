namespace ComputerShop.Core.DTOs;

public class SearchPageResponseDTO
{
    public List<ProductResponseDTO> Products { get; set; } = null!;
    public List<FilterGroupResponseDTO> Filters { get; set; } = null!;
    public int MinPrice { get; set; }
    public int MaxPrice { get; set; }
}