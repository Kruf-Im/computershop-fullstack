using System.ComponentModel.DataAnnotations;
using ComputerShop.Core.Enums;

namespace ComputerShop.Core.DTOs.Order;

public class OrderCreateDto
{
    [Required]
    public DeliveryMethod  DeliveryMethod { get; set; }
    [Required]
    public PaymentMethod PaymentMethod { get; set; }
    [Required]
    public string CityRef { get; set; }
    [Required]
    public string CityName { get; set; }
    public string? WarehouseRef { get; set; }
    public string? WarehouseName { get; set; }
    public string? StreetRef { get; set; }
    public string? StreetName { get; set; }
    public string? House { get; set; }
    
    // Recepient
    [Required(ErrorMessage = "Ім'я обов'язкове")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Ім'я отримувача має бути від 2 до 50 символів")]
    public string Name { get; set; }
    [Required(ErrorMessage = "Прізвище обов'язкове")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Прізвище отримувача має бути від 2 до 50 символів")]
    public string Surname { get; set; }
    [StringLength(50, MinimumLength = 2, ErrorMessage = "По-батькові отримувача має бути від 2 до 50 символів")]
    public string? Patronymic { get; set; }
    [Required(ErrorMessage = "Телефон є обов'язковим")]
    [RegularExpression(@"^380\d{9}$", ErrorMessage = "Телефон повинен мати 12 цифр")]
    public string Phone { get; set; }
}