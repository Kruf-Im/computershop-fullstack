using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class ReviewService : IReviewService
{
    private readonly IReviewRepository _reviewRepository;
    private readonly ILogger<ReviewService> _logger;

    public ReviewService(IReviewRepository reviewRepository,  ILogger<ReviewService> logger)
    {
        _reviewRepository = reviewRepository;
        _logger = logger;
    }
    public async Task<PagedResponseDto<ReviewResponseDTO>> GetProductReviewsAsync(int productId, int? userId, int page, int pageSize)
    {
        var query = _reviewRepository.GetQueryable()
            .Where(r => r.ProductId == productId);
        if (userId.HasValue)
        {
            query = query.Where(x => x.UserId == userId.Value || x.IsApproved);
        }
        else
        {
            query = query.Where(x => x.IsApproved);
        }
        
        var total = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(total / (decimal)pageSize);

        var items = await query
            .OrderByDescending(r => userId.HasValue && r.UserId == userId.Value)
            .ThenByDescending(r => r.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(r => new ReviewResponseDTO
            {
                Id = r.Id,
                Message = r.Message,
                Rating = r.Rating,
                UserId = r.UserId,
                UserName = r.User.Name,
                IsApproved = r.IsApproved,
                CreatedAt = r.CreatedAt,
            }).ToListAsync();

        return new PagedResponseDto<ReviewResponseDTO>
        {
            Items = items,
            TotalPages = totalPages,
            CurrentPage = page,
            TotalCount = total
        };
    }

    public async Task<bool> ReviewExistsAsync(int productId, int userId)
    {
        return await _reviewRepository.ReviewExistsAsync(productId, userId); 
    }

    public async Task CreateReviewAsync(int userId, ReviewCreateDTO reviewDTO)
    {
        if (await ReviewExistsAsync(reviewDTO.ProductId, userId))
        {
            throw new ConflictException("Review already exists");
        }
        var review = new Review
        {
            Message = reviewDTO.Message,
            Rating = reviewDTO.Rating,
            ProductId = reviewDTO.ProductId,
            UserId = userId,
            IsApproved = false,
            CreatedAt = DateTime.UtcNow
        };
        await _reviewRepository.CreateAsync(review);
        _logger.LogInformation("Review {ReviewId} created by user {UserId} for product {ProductId}",
            review.Id, userId, review.ProductId);
    }

    public async Task SetApprovalAsync(int id, bool isApproved)
    {
        var review = await _reviewRepository.GetByIdAsync(id);
        if (review == null)
        {
            throw new NotFoundException("Review not found");
        }
        review.IsApproved = isApproved;
        await _reviewRepository.UpdateAsync(review);
        _logger.LogInformation("Review {ReviewId} approval set to {IsApproved}", id, isApproved);
    }

    public async Task EditReviewAsync(int userId, int reviewId, ReviewUpdateDTO updateDTO)
    {
        var review = await _reviewRepository.GetByIdAsync(reviewId);
        if (review == null)
        {
            throw new NotFoundException("Review not found");
        }

        if (review.UserId != userId)
        {
            throw new IncorrectCredentialsException("User is unauthorized");
        }
        review.Message = updateDTO.Message;
        review.Rating = updateDTO.Rating;
        review.IsApproved = false;
        await _reviewRepository.UpdateAsync(review);
        _logger.LogInformation("Review {ReviewId} edited by user {UserId}", reviewId, userId);
    }

    public async Task DeleteReviewAsync(int reviewId, int userId, bool admin)
    {
        var review = await _reviewRepository.GetByIdAsync(reviewId);
        if (review == null)
        {
            throw new NotFoundException("Review not found");
        }
        if (!admin && review.UserId != userId)
            throw new IncorrectCredentialsException("You cannot delete this review");
        
        await _reviewRepository.DeleteAsync(review);
        _logger.LogInformation("Review {ReviewId} deleted by {DeletedBy} {UserId}",
            reviewId, admin ? "admin" : "author", userId);
    }

    public async Task<PagedResponseDto<ReviewAdminResponseDTO>> GetFilteredReviewsAsync(ReviewAdminFilterDTO filter)
    {
        var query = _reviewRepository.GetQueryable()
            .Include(r => r.Product)
            .Include(r => r.User)
            .AsQueryable();
        if (filter.IsApproved.HasValue)
        {
            query = query.Where(r => r.IsApproved == filter.IsApproved);
        }
        query = filter.OrderBy switch
        {
            "newest" => query.OrderByDescending(r => r.CreatedAt),
            "oldest" => query.OrderBy(r => r.CreatedAt),
            _ => query.OrderByDescending(r => r.Id)
        };
        
        var total = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(total / (decimal)filter.PageSize);
        var items = await query.Skip((filter.Page - 1) * filter.PageSize).Take(filter.PageSize)
            .Select(r => new ReviewAdminResponseDTO
            {
                Id = r.Id,
                Message = r.Message,
                Rating = r.Rating,
                IsApproved = r.IsApproved,
                CreatedAt = r.CreatedAt,
                UserName = r.User.Name,
                ProductId = r.ProductId,
                ProductName = r.Product.Name
            }).ToListAsync();
        return new PagedResponseDto<ReviewAdminResponseDTO>
        {
            Items = items,
            TotalPages = totalPages,
            CurrentPage = filter.Page,
            TotalCount = total,
        };
    }
}