using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IWishlistService
{
    Task<List<ProductResponseDTO>> GetWishlistedProductsAsync(int userId);
    Task<List<int>> GetWishlistProductIdsAsync(int userId);
    Task<List<int>> ToggleWishlistAsync(int userId, int productId);
    Task ClearWishlistAsync(int userId);
}