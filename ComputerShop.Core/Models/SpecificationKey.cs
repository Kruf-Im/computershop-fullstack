namespace ComputerShop.Core.Models;

public class SpecificationKey : BaseModel
{
    public string Name { get; set; } = String.Empty;
    
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
}