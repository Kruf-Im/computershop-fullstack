using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using ComputerShop.API.Extensions;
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
    public async Task<ActionResult<PagedResponseDto<ReviewResponseDTO>>> GetProductReviewsAsync([FromQuery] int productId, [FromQuery, Range(1, int.MaxValue)] int page = 1, [FromQuery, Range(1, 24)] int pageSize = 5)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        int? currentUserId = userIdClaim != null ? int.Parse(userIdClaim.Value) : null;
        return Ok(await _reviewService.GetProductReviewsAsync(productId, currentUserId, page, pageSize));
    }

    [HttpGet("admin/all")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PagedResponseDto<ReviewAdminResponseDTO>>> GetAllAdmin([FromQuery] ReviewAdminFilterDTO filter)
    {
        var reviews = await _reviewService.GetFilteredReviewsAsync(filter);
        return Ok(reviews);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create(ReviewCreateDTO dto)
    {
        await _reviewService.CreateReviewAsync(User.GetUserId(), dto);
        return Created();
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, ReviewUpdateDTO dto)
    {
        await _reviewService.EditReviewAsync(User.GetUserId(), id, dto); 
        return Ok();
    }
    
    [HttpPatch("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ApproveReview(int id, [FromBody] bool isApproved)
    {
        await _reviewService.SetApprovalAsync(id, isApproved);
        return Ok();
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        bool isAdmin = User.IsInRole("Admin");
        
        await _reviewService.DeleteReviewAsync(id, User.GetUserId(), isAdmin);
        return NoContent();
    }

}