using AutoMapper;
using AutoMapper.QueryableExtensions;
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
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<ReviewService> _logger;

    public ReviewService(IReviewRepository reviewRepository, IProductRepository productRepository, IMapper mapper,  ILogger<ReviewService> logger)
    {
        _reviewRepository = reviewRepository;
        _productRepository = productRepository;
        _mapper = mapper;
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
            .ProjectTo<ReviewResponseDTO>(_mapper.ConfigurationProvider)
            .ToListAsync();

        return new PagedResponseDto<ReviewResponseDTO>
        {
            Items = items,
            TotalPages = totalPages,
            CurrentPage = page,
            TotalCount = total
        };
    }
    public async Task CreateReviewAsync(int userId, ReviewCreateDTO reviewDTO)
    {
        if (!await _productRepository.ExistsAsync(reviewDTO.ProductId))
        {
            throw new NotFoundException("Product not found");
        }
        if (await _reviewRepository.ReviewExistsAsync(reviewDTO.ProductId, userId))
        {
            throw new ConflictException("Review already exists");
        }
        
        var review = _mapper.Map<Review>(reviewDTO);
        review.UserId = userId;
        review.CreatedAt = DateTime.UtcNow;
        review.IsApproved = false;
        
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
            throw new ForbiddenException("You cannot edit this review");
        }
        
        _mapper.Map(updateDTO, review);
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
            throw new ForbiddenException("You cannot delete this review");
        
        await _reviewRepository.DeleteAsync(review);
        _logger.LogInformation("Review {ReviewId} deleted by {DeletedBy} {UserId}",
            reviewId, admin ? "admin" : "author", userId);
    }

    public async Task<PagedResponseDto<ReviewAdminResponseDTO>> GetFilteredReviewsAsync(ReviewAdminFilterDTO filter)
    {
        var query = _reviewRepository.GetQueryable();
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
        
        var items = await query
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ProjectTo<ReviewAdminResponseDTO>(_mapper.ConfigurationProvider)
            .ToListAsync();
        
        return new PagedResponseDto<ReviewAdminResponseDTO>
        {
            Items = items,
            TotalPages = totalPages,
            CurrentPage = filter.Page,
            TotalCount = total,
        };
    }
}