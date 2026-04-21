namespace ComputerShop.Core.DTOs.Order;

public class OrderItemResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal ItemTotal { get; set; }
    public string ImageUrl { get; set; }
}