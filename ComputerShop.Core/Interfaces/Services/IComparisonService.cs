using ComputerShop.Core.DTOs;

namespace ComputerShop.Core.Interfaces;

public interface IComparisonService
{
    Task<List<ComparisonProductResponseDTO>> GetComparisonProductsAsync(int userId);
    Task<List<int>> GetComparisonProductIdsAsync(int userId);
    Task<List<int>> ToggleComparisonProductAsync(int userId, int productId);
    Task ClearComparisonProductsAsync(int userId);
}