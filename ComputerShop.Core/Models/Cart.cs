namespace ComputerShop.Core.Models;

public class Cart : BaseModel
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public List<CartItem> Items { get; set; } = null!;
}