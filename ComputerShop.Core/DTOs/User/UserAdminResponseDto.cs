using ComputerShop.Core.Enums;

namespace ComputerShop.Core.DTOs;

public class UserAdminResponseDto
{
    public int UserId { get; set; }
    public string Name { get; set; } = null!;
    public string Surname { get; set; } = null!;
    public string? Patronymic { get; set; }
    public string Email { get; set; } = null!;
    public string Phone { get; set; } = null!;
    public UserRole Role { get; set; }
    
}