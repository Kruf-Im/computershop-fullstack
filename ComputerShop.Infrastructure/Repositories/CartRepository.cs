using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class CartRepository : GenericRepository<Cart>, ICartRepository
{
    public CartRepository(ComputerShopDb context) : base(context)
    { }


    public async Task<Cart?> FindCartByUserId(int userId)
    {
        return await _dbSet
            .Include(c => c.User)
            .Include(c=>c.Items)
                .ThenInclude(c=>c.Product)
                .ThenInclude(p=>p.MainImage)
            .FirstOrDefaultAsync(c => c.UserId == userId);
    }
}