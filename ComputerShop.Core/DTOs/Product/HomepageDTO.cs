namespace ComputerShop.Core.DTOs;

public class HomepageDTO
{
    public List<ProductResponseDTO> TopSales { get; set; }
    public List<ProductResponseDTO> Trending { get; set; }
    public List<ProductResponseDTO> HighestRated { get; set; }
}