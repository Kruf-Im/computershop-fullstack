using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IReviewRepository : IGenericRepository<Review>
{
    public Task<List<Review>> GetProductReviewsAsync(int productId);
    public Task<bool> ReviewExistsAsync(int productId, int userId);
}