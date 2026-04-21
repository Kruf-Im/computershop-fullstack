namespace ComputerShop.Core.DTOs;

public class CartItemResponseDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }
    public int Stock { get; set; }
    public bool IsInStock { get; set; }
    public string MainImage { get; set; } = null!;
    public int Quantity { get; set; }
    public decimal TotalItemPrice { get; set; }
}