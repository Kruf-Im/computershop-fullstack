using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<CategoryService> _logger;
    public CategoryService(ICategoryRepository categoryRepository, IProductRepository productRepository, IMapper mapper,  ILogger<CategoryService> logger)
    {
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _logger = logger;
    }
    
    public async Task<List<CategoryDto>> GetCategoryPathAsync(int categoryId)
    {
        var path = new List<CategoryDto>();
        var current = await _categoryRepository.GetByIdAsync(categoryId);

        while (current != null)
        {
            path.Add(_mapper.Map<CategoryDto>(current));
            if(current.ParentCategoryId == null) break;
            
            current = await _categoryRepository.GetByIdAsync(current.ParentCategoryId.Value);
        }
        path.Reverse();
        return path;
    }

    public async Task CreateCategoryAsync(CategoryCreateDto dto)
    {
        var category = _mapper.Map<Category>(dto);
        
        await _categoryRepository.CreateAsync(category);
        _logger.LogInformation("Category {CategoryId} created", category.Id);
    }

    public async Task UpdateCategoryAsync(CategoryUpdateDto dto)
    {
        var category = await _categoryRepository.GetByIdAsync(dto.Id);
        if (category == null) 
            throw new NotFoundException("Category not found");
        if(dto.ParentCategoryId == dto.Id)
            throw new BadRequestException("Category cannot be parent to itself");
        
        _mapper.Map(dto, category);

        await _categoryRepository.UpdateAsync(category);
        _logger.LogInformation("Category {CategoryId} was updated", category.Id);
    }

    public async Task DeleteCategoryAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);
        if (category != null)
        {
            await _categoryRepository.DeleteAsync(category);
            _logger.LogInformation("Category {CategoryId} was deleted", category.Id);
        }
        else
        {
            throw new NotFoundException("Category not found");
        }
    }

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);
        if (category == null) throw new NotFoundException("Category not found");
        return _mapper.Map<CategoryDto>(category);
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

    public async Task<List<CategoryDto>> GetMainCategoriesAsync()
    {
        var categories =  await _categoryRepository.GetAllAsync();
        return _mapper.Map<List<CategoryDto>>(categories.Where(c => c.ParentCategoryId == null));
    }

    public async Task<List<CategoryDto>> GetSubCategoriesAsync(int id)
    {
        var categories =  await _categoryRepository.GetAllAsync();
        return _mapper.Map<List<CategoryDto>>(categories.Where(c => c.ParentCategoryId == id));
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
        return _mapper.Map<List<SpecificationResponseDto>>(category.SpecificationKeys);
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