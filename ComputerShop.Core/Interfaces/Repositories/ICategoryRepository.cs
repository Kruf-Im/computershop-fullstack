using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface ICategoryRepository : IGenericRepository<Category>
{
    Task<Category?> GetDetailedByIdAsync(int id);
    Task<bool> ExistsAsync(int id);
}