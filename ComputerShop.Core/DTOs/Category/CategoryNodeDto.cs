namespace ComputerShop.Core.DTOs;

public class CategoryNodeDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public List<CategoryNodeDto> Children { get; set; }
}