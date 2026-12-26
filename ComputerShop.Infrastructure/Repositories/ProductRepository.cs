using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class ProductRepository : GenericRepository<Product>, IProductRepository
{
    public ProductRepository(ComputerShopDb dbContext) : base(dbContext)
    { }
    

    public async Task<Product?> GetDetailedByIdAsync(int id)
    {
        return await _dbSet
            .Include(p => p.MainImage)
            .Include(p=>p.Images)
            .Include(p=>p.Reviews)
            .Include(p=>p.Category)
            .Include(p=>p.ProductSpecifications).ThenInclude(ps=>ps.SpecificationKey)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _dbSet.AnyAsync(p => p.Id == id && !p.IsDeleted);
    }
}