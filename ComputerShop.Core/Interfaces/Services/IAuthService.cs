using ComputerShop.Core.DTOs;

namespace ComputerShop.Core.Interfaces;

public interface IAuthService
{
    public Task<UserResponseDto> LoginAsync(UserLoginDTO loginDTO);
    public Task<UserResponseDto> RegisterAsync(UserRegisterDTO registerDTO);
    // public Task<bool> ChangePasswordAsync(UserChangePasswordDTO changePasswordDTO); todo: move to userservice
}