using ComputerShop.Core.DTOs;
using ComputerShop.Core.Interfaces;

namespace ComputerShop.Infrastructure.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    public UserService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<UserResponseDto> GetUserAsync(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new Exception("Користувача не знайдено");
        }
        return new UserResponseDto
        {
            Name = user.Name,
            Surname = user.Surname,
            Patronymic = user.Patronymic,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber
        };
    }

    public async Task<List<UserAdminResponseDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return users.Select(u=>new UserAdminResponseDto
        {
            UserId = u.Id,
            Name = u.Name,
            Surname = u.Surname,
            Patronymic = u.Patronymic,
            Email = u.Email,
            Phone = u.PhoneNumber,
            Role = u.Role
        }).ToList();
    }

    public async Task ChangePasswordAsync(int userId, UserChangePasswordDTO userChangePasswordDTO)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new Exception("Користувача не знайдено");
        }
        if (!BCrypt.Net.BCrypt.Verify(userChangePasswordDTO.OldPassword, user.PasswordHash))
        {
            throw new Exception("Старий пароль неправильний");
        }
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(userChangePasswordDTO.NewPassword);
        await _userRepository.UpdateAsync(user);
    }

    public async Task ChangePasswordAsync(int userId, string newPassword)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new Exception("Користувача не знайдено");
        }
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        await _userRepository.UpdateAsync(user);
    }

    public async Task UpdateUserAsync(int userId, UserUpdateDTO userUpdateDTO)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new Exception("Користувача не знайдено");
        }
        if (user.Email != userUpdateDTO.Email)
        {
            if(await _userRepository.EmailExists(userUpdateDTO.Email))
                throw new Exception("Електронну пошту зайнято");
        }

        if (user.PhoneNumber != userUpdateDTO.PhoneNumber)
        {
            if(await _userRepository.PhoneNumberExists(userUpdateDTO.PhoneNumber))
                throw new Exception("Номер телефону зайнято");
        }
        user.Name = userUpdateDTO.Name;
        user.Surname = userUpdateDTO.Surname;
        user.Patronymic = userUpdateDTO.Patronymic;
        user.Email = userUpdateDTO.Email;
        user.PhoneNumber = userUpdateDTO.PhoneNumber;
        await _userRepository.UpdateAsync(user);
    }
}