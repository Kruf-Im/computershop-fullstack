namespace ComputerShop.Core.Models;

public class Category : BaseModel
{
    public string Name { get; set; } = String.Empty;
    public int? ParentCategoryId { get; set; }
    public Category? ParentCategory { get; set; }
    public List<Category> SubCategories { get; set; } = new List<Category>();
    public List<Product> Products { get; set; } = new List<Product>();
    public List<SpecificationKey> SpecificationKeys { get; set; } = new List<SpecificationKey>();
}