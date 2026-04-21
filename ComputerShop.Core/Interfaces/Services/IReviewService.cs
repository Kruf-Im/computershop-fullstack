using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IReviewService
{
    public Task<PagedResponseDto<ReviewResponseDTO>> GetProductReviewsAsync(int productId, int? userId, int page, int pageSize);
    public Task<bool> ReviewExistsAsync(int productId, int userId);
    public Task CreateReviewAsync(int userId, ReviewCreateDTO reviewDTO);
    public Task SetApprovalAsync(int id, bool isApproved);
    public Task EditReviewAsync(int userId, int reviewId, ReviewUpdateDTO updateDTO);
    public Task DeleteReviewAsync(int reviewId, int userId, bool admin);
    Task<PagedResponseDto<ReviewAdminResponseDTO>> GetFilteredReviewsAsync(ReviewAdminFilterDTO filter);
}