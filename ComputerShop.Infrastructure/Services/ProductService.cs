using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Search;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryService _categoryService;
    private readonly IMapper _mapper;
    public ProductService(IProductRepository productRepository, ICategoryService categoryService, IMapper mapper)
    {
        _productRepository = productRepository;
        _categoryService = categoryService;
        _mapper = mapper;
    }
    public async Task<List<ProductResponseDTO>> GetTopSalesAsync()
    {
        var products = await GetFilteredProductsAsync(new ProductFilterDto() { SortBy = "top_sales", PageSize = 15 });
        return products.Products.Items;
    }

    public async Task<List<ProductResponseDTO>> GetTrendingAsync()
    {
        var products = await GetFilteredProductsAsync(new ProductFilterDto() { SortBy = "trending", PageSize = 15 });
        return products.Products.Items;
    }

    public async Task<List<ProductResponseDTO>> GetHighestRatedAsync()
    {
        var products = await GetFilteredProductsAsync(new ProductFilterDto() { SortBy = "rating", PageSize = 15 });
        return products.Products.Items;
    }

    public async Task<PagedProductResponseDto> GetFilteredProductsAsync(ProductFilterDto filter)
    {
        var baseQuery = _productRepository.GetQueryable()
            .Where(p => !p.IsDeleted)
            .AsNoTracking();
        var filterOptionsQuery = baseQuery;
        
        if (filter.CategoryId.HasValue)
        {
            var categoryIds = await _categoryService.GetCategoryAndChildrenIdsAsync(filter.CategoryId.Value);
            filterOptionsQuery = filterOptionsQuery.Where(p => categoryIds.Contains(p.CategoryId));
        }
        if (!string.IsNullOrEmpty(filter.Search))
            filterOptionsQuery = filterOptionsQuery.Where(p => EF.Functions.Like(p.Name, $"%{filter.Search}%") 
                                  || EF.Functions.Like(p.Description, $"%{filter.Search}%"));

        var rawFilterData = await filterOptionsQuery
            .Select(p => new { 
                p.Price, 
                Specs = p.ProductSpecifications.Select(ps => new { ps.SpecificationKey.Name, ps.Value }) 
            })
            .ToListAsync();

        var filterOptions = new FilterOptionsDto
        {
            MinPrice = rawFilterData.Any() ? rawFilterData.Min(p => p.Price) : 0,
            MaxPrice = rawFilterData.Any() ? rawFilterData.Max(p => p.Price) : 0,
            SubCategories = filter.CategoryId.HasValue 
                ? await _categoryService.GetSubCategoriesAsync(filter.CategoryId.Value) 
                : new List<CategorySimpleDTO>(),
            Specifications = rawFilterData
                .SelectMany(p => p.Specs)
                .GroupBy(ps => ps.Name)
                .ToDictionary(
                    g => g.Key,
                    g => g.Select(x => x.Value).Distinct().OrderBy(v => v).ToList()
                )
        };

        var productQuery = filterOptionsQuery;

        if (filter.MinPrice.HasValue)
            productQuery = productQuery.Where(p => p.Price >= filter.MinPrice.Value);
        if (filter.MaxPrice.HasValue)
            productQuery = productQuery.Where(p => p.Price <= filter.MaxPrice.Value);

        if (filter.Specifications != null && filter.Specifications.Any())
        {
            foreach (var spec in filter.Specifications)
            {
                productQuery = productQuery.Where(p => p.ProductSpecifications.Any(ps => 
                    ps.SpecificationKey.Name == spec.Key && spec.Value.Contains(ps.Value)));
            }
        }

        var orderedQuery = productQuery.OrderByDescending(p => p.Stock > 0);

        productQuery = filter.SortBy switch
        {
            "price_asc" => orderedQuery.ThenBy(p => p.Price),
            "price_desc" => orderedQuery.ThenByDescending(p => p.Price),
            "rating" => orderedQuery
                .ThenByDescending(p => p.Reviews.Where(r => r.IsApproved)
                    .Average(r => (double?)r.Rating) ?? 0)
                .ThenByDescending(p=> p.Reviews.Count),
            "top_sales" => orderedQuery.ThenByDescending(p => p.OrderProducts.Sum(oi => oi.Quantity)),
            "trending" => orderedQuery.ThenByDescending(p => p.CartItems.Count),
            "newest" => orderedQuery.ThenByDescending(p => p.Id),
            _ => orderedQuery.ThenBy(p => p.Price)
        };
        
        var totalCount = await productQuery.CountAsync();
        
        var products = await productQuery
            .Include(p => p.MainImage)
            .Include(p => p.Reviews)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();
        var items = _mapper.Map<List<ProductResponseDTO>>(products);

        return new PagedProductResponseDto
        {
            Products = new PagedResponseDto<ProductResponseDTO> 
            { 
                Items = items, 
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize),
                CurrentPage = filter.PageNumber
            },
            FilterOptions = filterOptions
        };
    }
    
    public async Task<PagedResponseDto<ProductDetailsDto>> GetProductsAdminAsync(AdminFilterDto filter)
    {
        var query = _productRepository.GetQueryable()
            .IgnoreQueryFilters() 
            .AsNoTracking();
        query = filter.Status switch
        {
            "In Stock" => query.Where(p => !p.IsDeleted && p.Stock > 0),
            "Out of Stock" => query.Where(p => !p.IsDeleted && p.Stock == 0),
            "Deleted" => query.Where(p => p.IsDeleted),
            _ => query
        };
        if (!string.IsNullOrEmpty(filter.Search))
        {
            query = query.Where(p => EF.Functions.Like(p.Name, $"%{filter.Search}%") 
                                     || EF.Functions.Like(p.Description, $"%{filter.Search}%"));
        }

        var orderedQuery = query.OrderByDescending(p => p.Id);

        var totalCount = await query.CountAsync();

        var products = await query
            .Include(p => p.MainImage)
            .Include(p => p.Reviews)
            .Include(p => p.ProductSpecifications)
            .ThenInclude(ps => ps.SpecificationKey)
            .Include(p => p.Category)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        var items = _mapper.Map<List<ProductDetailsDto>>(products);
        
        foreach (var item in items)
        {
            var originalProduct = products.First(p => p.Id == item.Id);
            item.CategoryPath = await _categoryService.GetCategoryPathAsync(originalProduct.CategoryId);
        }

        return new PagedResponseDto<ProductDetailsDto>
        { 
            Items = items, 
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize),
            CurrentPage = filter.PageNumber
        };
    }

    public async Task UpdateStockAsync(int id, UpdateStockDto dto)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            throw new Exception("Товар не знайдено");
        
        product.Stock = dto.Stock;
        await _productRepository.UpdateAsync(product);
    }

    public async Task UpdateDiscountAsync(int id, UpdateDiscountDto dto)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            throw new Exception("Товар не знайдено");

        if (!dto.DiscountedPrice.HasValue)
        {
            if (product.OldPrice.HasValue)
            {
                product.Price = product.OldPrice.Value;
                product.OldPrice = null;
            }
        }
        else
        {
            if (!product.OldPrice.HasValue)
            {
                product.OldPrice = product.Price;
            }
            if (dto.DiscountedPrice >= product.OldPrice)
            {
                throw new Exception("Акційна ціна має бути меншою за основну");
            }

            product.Price = dto.DiscountedPrice.Value;
        }
        await _productRepository.UpdateAsync(product);
    }

    public async Task<ProductDetailsDto> GetProductDetailsAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null || product.IsDeleted)
            throw new Exception("Товар не знайдено");
        var dto = _mapper.Map<ProductDetailsDto>(product);
        dto.CategoryPath = await _categoryService.GetCategoryPathAsync(product.CategoryId);
        return dto;
    }

    public async Task CreateProductAsync(ProductCreateDTO productCreateDTO)
    {
        // 1. Створюємо список усіх зображень (без дублікатів)
        var allImages = productCreateDTO.ImageUrls
            .Take(8)
            .Select(url => new ProductImage { ImageUrl = url, CreatedAt = DateTime.UtcNow })
            .ToList();

        // 2. Запам'ятовуємо ПЕРШЕ зображення зі списку, щоб потім зробити його головним
        // (Ми впевнені, що воно є, бо DTO має [MinLength(1)])
        var mainImage = allImages.First();

        // 3. Формуємо продукт
        var product = new Product
        {
            Name = productCreateDTO.Name,
            Description = productCreateDTO.Description,
            Price = productCreateDTO.Price,
            Stock = productCreateDTO.Stock,
            CategoryId = productCreateDTO.CategoryId,
            CreatedAt = DateTime.UtcNow,
    
            Images = allImages, // Віддаємо EF Core список картинок для збереження
    
            ProductSpecifications = productCreateDTO.Specifications
                .Select(spec => new ProductSpecification
                {
                    SpecificationKeyId = spec.SpecificationKeyId,
                    Value = spec.Value,
                }).ToList(),
        };

        // 4. Зберігаємо продукт (В цей момент EF Core запише і товар, і всі картинки в БД, і згенерує їм ID)
        await _productRepository.CreateAsync(product);

        // 5. ТЕПЕР змінна mainImage вже має свій ID з бази. Прив'язуємо її до продукту.
        product.MainImageId = mainImage.Id; 
        await _productRepository.UpdateAsync(product);
    }

    public Task UpdateProductAsync()
    {
        throw new NotImplementedException();
    }

    public async Task SoftDeleteProductAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            return;
        product.IsDeleted = true;
        await _productRepository.UpdateAsync(product);
    }

    public async Task RestoreProductAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            return;
        product.IsDeleted = false;
        await _productRepository.UpdateAsync(product);
    }

    public async Task<List<ProductResponseDTO>> GetProductsByIdsAsync(List<int> ids)
    {
        var products = await _productRepository.GetQueryable()
            .Where(p => ids.Contains(p.Id) && !p.IsDeleted)
            .ToListAsync();
        var items = _mapper.Map<List<ProductResponseDTO>>(products);
        return ids
            .Select(id => items.FirstOrDefault(p => p.Id == id))
            .Where(p => p != null)
            .Cast<ProductResponseDTO>()
            .ToList();
    }

    
}
