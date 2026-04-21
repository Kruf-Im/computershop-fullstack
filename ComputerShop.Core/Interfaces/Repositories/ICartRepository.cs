using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface ICartRepository : IGenericRepository<Cart>
{
    Task<Cart?> FindCartByUserId(int userId);
}