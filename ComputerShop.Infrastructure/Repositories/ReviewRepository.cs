using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class ReviewRepository : GenericRepository<Review>, IReviewRepository
{
    public ReviewRepository(ComputerShopDb context) : base(context)
    { }

    public Task<List<Review>> GetProductReviewsAsync(int productId)
    {
        return _dbSet
            .Include(r => r.User)
            .Where(r => r.ProductId == productId)
            .Where(r => r.IsApproved == true)
            .OrderBy(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<bool> ReviewExistsAsync(int productId, int userId)
    {
        return await _dbSet.Where(r=>r.ProductId == productId && r.UserId == userId).AnyAsync();
    }
}