using ComputerShop.Core.DTOs;

namespace ComputerShop.Core.Interfaces;

public interface IUserService
{
    public Task<UserResponseDto> GetUserAsync(int userId);
    public Task<List<UserAdminResponseDto>> GetAllUsersAsync();
    public Task ChangePasswordAsync(int userId, UserChangePasswordDTO userChangePasswordDTO);
    public Task ChangePasswordAsync(int userId, string newPassword);
    public Task UpdateUserAsync(int userId, UserUpdateDTO userResponseDTO);
    
}