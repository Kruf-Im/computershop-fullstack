using ComputerShop.Core.Enums;

namespace ComputerShop.Core.Models;

public class User : BaseModel
{
    public string Name { get; set; } = String.Empty;
    public string Surname { get; set; } = String.Empty;
    public string? Patronymic { get; set; }
    public string Email { get; set; } = String.Empty;
    public string PhoneNumber { get; set; } = String.Empty;
    public string PasswordHash { get; set; } = String.Empty;
    public UserRole Role { get; set; } = UserRole.Customer;
    
    public List<Order> Orders { get; set; } = new List<Order>();
    public List<Review> Reviews { get; set; } = new List<Review>();
}