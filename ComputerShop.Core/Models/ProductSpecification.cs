namespace ComputerShop.Core.Models;

public class ProductSpecification : BaseModel
{
    public string Value { get; set; } = null!;
    
    public int SpecificationKeyId { get; set; }
    public SpecificationKey SpecificationKey { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
}