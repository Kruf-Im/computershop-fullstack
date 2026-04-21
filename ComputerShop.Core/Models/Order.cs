using ComputerShop.Core.Enums;

namespace ComputerShop.Core.Models;

public class Order : BaseModel
{
    public decimal TotalPrice { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Packing;
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public List<OrderProduct> OrderItems { get; set; } = new List<OrderProduct>();
    
    // Nova Poshta
    public DeliveryMethod DeliveryMethod { get; set; } // У відділення/поштомат або кур'єром
    public string CityRef { get; set; } = null!;
    public string? WarehouseRef { get; set; } 
    
    public string CityName { get; set; } = null!;
    public string WarehouseName { get; set; } = null!;
    
    public string? StreetRef { get; set; }
    public string? StreetName { get; set; }
    public string? House { get; set; } // Включно з номером квартири
    public string? TrackingNumber { get; set; }
    
    // Payment
    public PaymentMethod PaymentMethod { get; set; } // Оплата при отриманні або LiqPay
    
    // Recepient
    public string Name { get; set; } = null!;
    public string Surname { get; set; } = null!;
    public string? Patronymic { get; set; } = null!;
    public string Phone { get; set; }  = null!;
}