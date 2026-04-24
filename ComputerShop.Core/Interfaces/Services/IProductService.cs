using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Search;

namespace ComputerShop.Core.Interfaces;

public interface IProductService
{
    public Task<List<ProductResponseDTO>> GetTopSalesAsync();
    public Task<List<ProductResponseDTO>> GetTrendingAsync();
    public Task<List<ProductResponseDTO>> GetHighestRatedAsync();
    public Task<PagedProductResponseDto> GetFilteredProductsAsync(ProductFilterDto filter);
    public Task<ProductDetailsDto> GetProductDetailsAsync(int id);
    public Task CreateProductAsync(ProductCreateDTO productCreateDTO);
    public Task UpdateProductAsync(); // ProductUpdateDto as a parameter here
    public Task SoftDeleteProductAsync(int id);
    public Task RestoreProductAsync(int id);
    public Task<List<ProductResponseDTO>> GetProductsByIdsAsync(List<int> ids);
    public Task<PagedResponseDto<ProductDetailsDto>> GetProductsAdminAsync(AdminFilterDto filter);
}