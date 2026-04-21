using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class ComparisonRepository : GenericRepository<ComparisonItem>, IComparisonRepository
{
    public ComparisonRepository(ComputerShopDb context) : base(context)
    { }

    public async Task<ComparisonItem?> GetComparisonItem(int userId, int productId)
    {
        var item = await _dbSet.FirstOrDefaultAsync(i=> i.UserId == userId && i.ProductId == productId);
        return item;
    }
}