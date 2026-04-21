namespace ComputerShop.Core.DTOs;

public class FilterGroupResponseDTO
{
    public string Name { get; set; } = null!;
    public List<string> Values { get; set; } = null!;
}