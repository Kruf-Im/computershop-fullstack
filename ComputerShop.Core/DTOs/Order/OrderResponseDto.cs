namespace ComputerShop.Core.DTOs.Order;

public class OrderResponseDto
{
    public int OrderId { get; set; }
    
    public string RecepientName { get; set; }
    public string RecepientPhone { get; set; }
    
    public decimal TotalPrice { get; set; }
    public string Status { get; set; }
    public string PaymentMethod { get; set; }
    public string DeliveryMethod { get; set; }
    public string DeliveryAddress { get; set; }
    public string? TrackingNumber { get; set; }
    public List<OrderItemResponseDto> Items { get; set; }
    
    public DateTime CreatedAt { get; set; }
}