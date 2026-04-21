using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class UserLoginDTO
{
    [DisplayFormat(ConvertEmptyStringToNull = true)]
    [EmailAddress(ErrorMessage = "Некоректний формат електронної пошти")]
    public string? Email { get; set; }
    [DisplayFormat(ConvertEmptyStringToNull = true)]
    [RegularExpression(@"^380\d{9}$", ErrorMessage = "Телефон має 12 цифр")]
    public string? Phonenumber { get; set; }
    [Required(ErrorMessage = "Пароль є обов'язковим")]
    [StringLength(20, MinimumLength = 6, ErrorMessage = "Пароль має бути від 6 до 20 символів")]
    public string Password { get; set; } = string.Empty;
}