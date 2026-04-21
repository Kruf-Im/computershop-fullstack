using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class UserChangePasswordDTO
{
    [Required(ErrorMessage = "Старий пароль є обов'язковим")]
    [StringLength(20, MinimumLength = 6, ErrorMessage = "Пароль має бути від 6 до 20 символів")]
    public string OldPassword { get; set; } = String.Empty;
    [Required(ErrorMessage = "Новий пароль є обов'язковим")]
    [StringLength(20, MinimumLength = 6, ErrorMessage = "Пароль має бути від 6 до 20 символів")]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$", ErrorMessage = "Пароль має мати хоча б одну малу літеру, одну велику літеру, одну цифру")]
    public string NewPassword { get; set; } = String.Empty;
    [Required(ErrorMessage = "Підтвердження паролю є обов'язковим")]
    [Compare("NewPassword", ErrorMessage = "Пароль має збігатися")]
    public string PasswordConfirm { get; set; } = String.Empty;
}