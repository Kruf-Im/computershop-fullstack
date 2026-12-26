using ComputerShop.Core.DTOs;

namespace ComputerShop.Core.Interfaces;

public interface ICategoryService
{
    Task<List<CategoryDto>> GetCategoryPathAsync(int categoryId);
    Task CreateCategoryAsync(CategoryCreateDto dto);
    Task UpdateCategoryAsync(CategoryUpdateDto dto);
    Task DeleteCategoryAsync(int id);
    Task<CategoryDto?> GetByIdAsync(int id);
    Task<List<CategoryNodeDto>> GetCategoryTreeAsync();
    Task<List<CategoryDto>> GetMainCategoriesAsync();
    Task<List<CategoryDto>> GetSubCategoriesAsync(int id);
    Task<List<FilterGroupResponseDTO>> GetCategoryFiltersAsync(int id);
    Task<List<SpecificationResponseDto>> GetSpecificationsAsync(int id);
    Task<List<int>> GetCategoryAndChildrenIdsAsync(int categoryId);
}