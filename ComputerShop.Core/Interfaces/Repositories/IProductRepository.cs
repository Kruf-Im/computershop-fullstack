using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IProductRepository : IGenericRepository<Product>
{
    public Task<Product?> GetDetailedByIdAsync(int id);
    public IQueryable<Product> GetQueryable();
}