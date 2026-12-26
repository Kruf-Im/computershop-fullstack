using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class CategoryRepository : GenericRepository<Category>, ICategoryRepository
{
    public CategoryRepository(ComputerShopDb context) : base(context)
    { }

    public async Task<Category?> GetDetailedByIdAsync(int id)
    {
        return await _context.Categories
            .Include(c => c.SpecificationKeys)
            .Include(c => c.Products)
            .Include(c => c.SubCategories)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.Categories.AnyAsync(c => c.Id == id);
    }
}