namespace ComputerShop.Core.Models;

public class Product : BaseModel
{
    public string Name { get; set; } = String.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }
    public int Stock { get; set; }
    public bool IsDeleted { get; set; } = false;
    
    public int? MainImageId { get; set; }
    public ProductImage? MainImage { get; set; } = null!;
    public List<ProductImage> Images { get; set; } = new List<ProductImage>();
    
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    
    public List<OrderProduct> OrderProducts { get; set; } = new List<OrderProduct>();
    public List<CartItem> CartItems { get; set; } = new List<CartItem>();
    public List<ProductSpecification> ProductSpecifications { get; set; } = new List<ProductSpecification>();
    public List<Review> Reviews { get; set; } = new List<Review>();
}