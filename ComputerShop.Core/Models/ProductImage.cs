namespace ComputerShop.Core.Models;

public class ProductImage : BaseModel
{
    public string ImageUrl { get; set; } = String.Empty;
    
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
}