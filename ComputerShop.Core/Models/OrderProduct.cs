namespace ComputerShop.Core.Models;

public class OrderProduct : BaseModel
{
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;
}