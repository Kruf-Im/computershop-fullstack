using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Search;

namespace ComputerShop.Core.Interfaces;

public interface IProductService
{
    Task<List<ProductResponseDTO>> GetTopSalesAsync();
    Task<List<ProductResponseDTO>> GetTrendingAsync();
    Task<List<ProductResponseDTO>> GetHighestRatedAsync();
    Task<PagedProductResponseDto> GetFilteredProductsAsync(ProductFilterDto filter);
    Task<ProductDetailsDto> GetProductDetailsAsync(int id);
    Task CreateProductAsync(ProductCreateDTO dto);
    Task UpdateProductAsync(int id, ProductUpdateDto dto); // ProductUpdateDto as a parameter here
    Task SoftDeleteProductAsync(int id);
    Task RestoreProductAsync(int id);
    Task<List<ProductResponseDTO>> GetProductsByIdsAsync(List<int> ids);
    Task<ProductUpdateResponseDto> GetProductAdminAsync(int id);
    Task<PagedResponseDto<ProductDetailsDto>> GetProductsAdminAsync(AdminFilterDto filter);
    Task UpdateStockAsync(int id, UpdateStockDto dto);
    Task UpdateDiscountAsync(int id, UpdateDiscountDto dto);
}