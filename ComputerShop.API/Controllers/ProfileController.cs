using System.Security.Claims;
using ComputerShop.API.Extensions;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class ProfileController : ControllerBase
{
    private readonly IUserService _userService;
    public ProfileController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<UserResponseDto>> GetProfileInfo()
    {
        var user = await _userService.GetUserAsync(User.GetUserId());
        return Ok(user);
    }

    [HttpGet("all")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<UserAdminResponseDto>>> GetAllUsers()
    {
        var users = await _userService.GetAllUsersAsync();
        return Ok(users);
    }
    
    [HttpPut("password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword(UserChangePasswordDTO userChangePasswordDTO)
    {
        await _userService.ChangePasswordAsync(User.GetUserId(), userChangePasswordDTO); 
        return Ok();
    }
    
    [HttpPut("{id}/password")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ChangePasswordAdmin(int id, string password)
    {
        await _userService.ChangePasswordAsync(id, password);
        return Ok();
    }

    [HttpPut]
    [Authorize]
    public async Task<IActionResult> EditUser(UserUpdateDTO userUpdateDTO)
    {
        await _userService.UpdateUserAsync(User.GetUserId(), userUpdateDTO);
        return Ok();
    }

}