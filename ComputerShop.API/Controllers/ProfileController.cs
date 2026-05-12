using System.Security.Claims;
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
        int userId = GetUserId();
        try
        {
            var user = await _userService.GetUserAsync(userId);
            return Ok(user);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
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
        int userId = GetUserId();
        try
        {
            await _userService.ChangePasswordAsync(userId, userChangePasswordDTO);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
    [HttpPut("{id}/password")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ChangePasswordAdmin(int id, string password)
    {
        try
        {
            await _userService.ChangePasswordAsync(id, password);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut]
    [Authorize]
    public async Task<IActionResult> EditUser(UserUpdateDTO userUpdateDTO)
    {
        int userId = GetUserId();
        try
        {
            await _userService.UpdateUserAsync(userId, userUpdateDTO);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (claim == null)
            throw new Exception("Unauthorized");
        return int.Parse(claim.Value);
    }
}