using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<UserService> _logger;
    public UserService(IUserRepository userRepository, IMapper mapper, ILogger<UserService> logger)
    {
        _userRepository = userRepository;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<UserResponseDto> GetUserAsync(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new NotFoundException("User not found");
        }
        var response = _mapper.Map<UserResponseDto>(user);
        return response;
    }

    public async Task<List<UserAdminResponseDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return _mapper.Map<List<UserAdminResponseDto>>(users);
    }

    public async Task ChangePasswordAsync(int userId, UserChangePasswordDTO userChangePasswordDTO)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new NotFoundException("User not found");
        }
        if (!BCrypt.Net.BCrypt.Verify(userChangePasswordDTO.OldPassword, user.PasswordHash))
        {
            throw new BadRequestException("Old password doesn't match");
        }
        if (userChangePasswordDTO.NewPassword == userChangePasswordDTO.OldPassword)
            throw new BadRequestException("New password must differ from old password");
        
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(userChangePasswordDTO.NewPassword);
        await _userRepository.UpdateAsync(user);
        _logger.LogInformation("User {UserId} changed their password", userId);
    }

    public async Task ChangePasswordAsync(int userId, string newPassword)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new NotFoundException("User not found");
        }
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        await _userRepository.UpdateAsync(user);
    }

    public async Task UpdateUserAsync(int userId, UserUpdateDTO userUpdateDTO)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new NotFoundException("User not found");
        }
        if (user.Email != userUpdateDTO.Email)
        {
            if(await _userRepository.EmailExists(userUpdateDTO.Email))
                throw new ConflictException("Email taken");
        }
        if (user.PhoneNumber != userUpdateDTO.PhoneNumber)
        {
            if(await _userRepository.PhoneNumberExists(userUpdateDTO.PhoneNumber))
                throw new ConflictException("Phone number taken");
        }
        
        _mapper.Map(userUpdateDTO, user);
        
        await _userRepository.UpdateAsync(user);
        _logger.LogInformation("User {UserId} updated their profile", userId);
    }
}