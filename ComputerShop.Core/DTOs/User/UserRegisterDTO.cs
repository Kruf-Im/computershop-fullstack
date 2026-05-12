using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class UserRegisterDTO
{
    [Required(ErrorMessage = "Ім'я обов'язкове")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Ім'я користувача має бути від 2 до 50 символів")]
    [RegularExpression(@"^[a-zA-Zа-яА-ЯіІїЇєЄґҐ' -]+$", ErrorMessage = "Ім'я може містити лише літери, пробіли, дефіси, апострофи")]
    public string Name { get; set; } = String.Empty;
    [Required(ErrorMessage = "Прізвище обов'язкове")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Прізвище користувача має бути від 2 до 50 символів")]
    [RegularExpression(@"^[a-zA-Zа-яА-ЯіІїЇєЄґҐ' -]+$", ErrorMessage = "Прізвище може містити лише літери, пробіли, дефіси, апострофи")]
    public string Surname { get; set; } = String.Empty;
    [StringLength(50, MinimumLength = 2, ErrorMessage = "По-батькові користувача має бути від 2 до 50 символів")]
    [RegularExpression(@"^[a-zA-Zа-яА-ЯіІїЇєЄґҐ' -]+$", ErrorMessage = "По-батькові може містити лише літери, пробіли, дефіси, апострофи")]
    public string? Patronymic { get; set; } = null;
    [Required(ErrorMessage = "Електронна пошта обов'язкова")]
    [EmailAddress(ErrorMessage = "Некоректний формат електронної пошти")]
    public string Email { get; set; } = String.Empty;
    [Required(ErrorMessage = "Телефон є обов'язковим")]
    [RegularExpression(@"^380\d{9}$", ErrorMessage = "Телефон має 12 цифр")]
    public string PhoneNumber { get; set; } = String.Empty;
    [Required(ErrorMessage = "Пароль є обов'язковим")]
    [StringLength(20, MinimumLength = 6, ErrorMessage = "Пароль має бути від 6 до 20 символів")]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$", ErrorMessage = "Пароль має мати хоча б одну малу літеру, одну велику літеру, одну цифру")]
    public string Password { get; set; } = String.Empty;
    [Required(ErrorMessage = "Підтвердження паролю є обов'язковим")]
    [Compare("Password", ErrorMessage = "Пароль має збігатися")]
    public string PasswordConfirm { get; set; } = String.Empty;
}