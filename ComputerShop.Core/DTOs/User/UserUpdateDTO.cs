using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class UserUpdateDTO
{
    [Required(ErrorMessage = "Ім'я обов'язкове")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Ім'я користувача має бути від 2 до 50 символів")]
    public string Name { get; set; } = String.Empty;
    [Required(ErrorMessage = "Прізвище обов'язкове")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Прізвище користувача має бути від 2 до 50 символів")]
    public string Surname { get; set; } = String.Empty;
    [StringLength(50, MinimumLength = 2, ErrorMessage = "По-батькові користувача не може бути більше 50 символів")]
    public string? Patronymic { get; set; }
    [Required(ErrorMessage = "Електронна пошта обов'язкова")]
    [EmailAddress(ErrorMessage = "Некоректний формат електронної пошти")]
    public string Email { get; set; } = String.Empty;
    [Required(ErrorMessage = "Телефон є обов'язковим")]
    [RegularExpression(@"^380\d{9}$", ErrorMessage = "Телефон має мати 12 цифр")]
    public string PhoneNumber { get; set; } = String.Empty;
}