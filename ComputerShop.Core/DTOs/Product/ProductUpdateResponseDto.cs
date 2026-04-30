namespace ComputerShop.Core.DTOs;

public class ProductUpdateResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public int CategoryId { get; set; }
    public List<string> ImageUrls { get; set; } = new List<string>();
    public List<SpecificationValueDTO> Specifications { get; set; } = new List<SpecificationValueDTO>();
}