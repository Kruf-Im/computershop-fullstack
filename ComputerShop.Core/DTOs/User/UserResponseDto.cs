namespace ComputerShop.Core.DTOs;

public class UserResponseDto
{
    public string Name { get; set; } = null!;
    public string Surname { get; set; } = null!;
    public string? Patronymic { get; set; }
    public string Email { get; set; } = null!;
    public string PhoneNumber { get; set; } = null!;
    public string Token { get; set; } = null!;
}