using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;
    private readonly IProductRepository _productRepository;

    public CategoryService(ICategoryRepository categoryRepository, IProductRepository productRepository)
    {
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
    }
    
    public async Task<List<CategorySimpleDTO>> GetCategoryPathAsync(int categoryId)
    {
        var path = new List<CategorySimpleDTO>();
        var current = await _categoryRepository.GetByIdAsync(categoryId);

        while (current != null)
        {
            path.Add(new CategorySimpleDTO()
            {
                Id = current.Id,
                Name = current.Name,
            });
            if(current.ParentCategoryId == null) break;
            
            current = await _categoryRepository.GetByIdAsync(current.ParentCategoryId.Value);
        }
        path.Reverse();
        return path;
    }

    public async Task CreateCategoryAsync(CategoryCreateDto dto)
    {
        var category = new Category 
        { 
            Name = dto.Name, 
            ParentCategoryId = dto.ParentCategoryId == 0 ? null : dto.ParentCategoryId 
        };
        await _categoryRepository.CreateAsync(category);
    }

    public async Task UpdateCategoryAsync(CategoryUpdateDto dto)
    {
        var category = await _categoryRepository.GetByIdAsync(dto.Id);
        if (category == null) 
            throw new NotFoundException("Category not found");
        
        category.Name = dto.Name;
        category.ParentCategoryId = dto.ParentCategoryId == 0 ? null : dto.ParentCategoryId;

        await _categoryRepository.UpdateAsync(category);
    }

    public async Task DeleteCategoryAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);
        if (category != null)
        {
            await _categoryRepository.DeleteAsync(category);
        }
    }

    public async Task<CategoryResponseDto?> GetByIdAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);
        if (category == null) throw new NotFoundException("Category not found");
        return new CategoryResponseDto()
        {
            Id = category.Id,
            Name = category.Name,
        };
    }

    public async Task<List<CategoryNodeDto>> GetCategoryTreeAsync()
    {
        var categories = await _categoryRepository.GetAllAsync();
        return categories.Where(c => c.ParentCategoryId == null)
            .Select(c => new CategoryNodeDto()
            {
                Id = c.Id,
                Name = c.Name,
                Children = categories.Where(child => child.ParentCategoryId == c.Id)
                    .Select(child=>new CategoryNodeDto()
                    {
                        Id = child.Id,
                        Name = child.Name,
                    }).ToList()
            }).ToList();
    }

    public async Task<List<CategorySimpleDTO>> GetMainCategoriesAsync()
    {
        var categories =  await _categoryRepository.GetAllAsync();
        return categories.Where(c => c.ParentCategoryId == null)
            .Select(c=> new CategorySimpleDTO()
            {
                Id = c.Id,
                Name = c.Name,
            }).ToList();
    }

    public async Task<List<CategorySimpleDTO>> GetSubCategoriesAsync(int id)
    {
        var categories =  await _categoryRepository.GetAllAsync();
        return categories.Where(c => c.ParentCategoryId == id)
            .Select(c=> new CategorySimpleDTO()
            {
                Id = c.Id,
                Name = c.Name,
            }).ToList();
    }

    public async Task<List<FilterGroupResponseDTO>> GetCategoryFiltersAsync(int id)
    {
        var query = _productRepository.GetQueryable()
            .Where(p => p.CategoryId == id && !p.IsDeleted);
        var specs = await query
            .SelectMany(p => p.ProductSpecifications)
            .Select(ps => new { Key = ps.SpecificationKey.Name, Value = ps.Value })
            .Distinct()
            .ToListAsync();

        return specs
            .GroupBy(s => s.Key)
            .Select(g => new FilterGroupResponseDTO
            {
                Name = g.Key,
                Values = g.Select(v => v.Value).OrderBy(v => v).ToList()
            }).ToList();
    }

    public async Task<List<SpecificationResponseDto>> GetSpecificationsAsync(int id)
    {
        var category = await _categoryRepository.GetDetailedByIdAsync(id);
        if (category == null)
            throw new NotFoundException($"Category with id {id} not found");
        return category.SpecificationKeys.Select(sk => new SpecificationResponseDto()
        {
            Id = sk.Id,
            Name = sk.Name,
        }).ToList();
    }

    public async Task<List<int>> GetCategoryAndChildrenIdsAsync(int categoryId)
    {
        var categories = await _categoryRepository.GetAllAsync();
        var childIds = categories
            .Where(c => c.ParentCategoryId == categoryId)
            .Select(c => c.Id)
            .ToList();
        childIds.Add(categoryId);
    
        return childIds;
    }
}