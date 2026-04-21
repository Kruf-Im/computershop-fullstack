using ComputerShop.Core.DTOs;

namespace ComputerShop.Core.Interfaces;

public interface ICartService
{
    Task<CartResponseDTO> GetCart(int userId);
    Task<int> AddToCartAsync(int userId, int productId);
    Task<int> UpdateQuantityAsync(int userId, int productId, int quantity);
    Task<int> RemoveFromCartAsync(int userId, int productId);
    Task<int> ClearCartAsync(int userId);
    Task<List<int>> GetCartIdsAsync(int userId);
}