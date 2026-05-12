using System.Security.Claims;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Interfaces;
using ComputerShop.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class ReviewsController : ControllerBase
{
    private readonly IReviewService _reviewService;
    public ReviewsController(IReviewService reviewService)
    {
        _reviewService = reviewService;
    }
    
    [HttpGet]
    public async Task<ActionResult<PagedResponseDto<ReviewResponseDTO>>> GetProductReviewsAsync([FromQuery] int productId, [FromQuery] int page = 1, [FromQuery] int pageSize = 5)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        int? currentUserId = userIdClaim != null ? int.Parse(userIdClaim.Value) : null;
        try
        {
            return Ok(await _reviewService.GetProductReviewsAsync(productId, currentUserId, page, pageSize));
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("admin/all")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PagedResponseDto<ReviewAdminResponseDTO>>> GetAllAdmin([FromQuery] ReviewAdminFilterDTO filter)
    {
        try
        {
            var reviews = await _reviewService.GetFilteredReviewsAsync(filter);
            return Ok(reviews);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create(ReviewCreateDTO dto)
    {
        int userId = GetUserId();
        try
        {
            await _reviewService.CreateReviewAsync(userId, dto);
            return Created();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, ReviewUpdateDTO dto)
    {
        int userId = GetUserId();
        try
        {
            await _reviewService.EditReviewAsync(userId, id, dto);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
    [HttpPatch("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ApproveReview(int id, [FromBody] bool isApproved)
    {
        try
        {
            await _reviewService.SetApprovalAsync(id, isApproved);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        int userId = GetUserId();
        bool isAdmin = User.IsInRole("Admin");
        
        await _reviewService.DeleteReviewAsync(id, userId, isAdmin);
        return NoContent();
    }
    
    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (claim == null)
            throw new Exception("Unauthorized");
        return int.Parse(claim.Value);
    }
}