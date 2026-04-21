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
    public ProductService(IProductRepository productRepository, ICategoryService categoryService)
    {
        _productRepository = productRepository;
        _categoryService = categoryService;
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
        
        var items = await productQuery
            .Include(p => p.MainImage)
            .Include(p => p.Reviews)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(p => new ProductResponseDTO
            {
                Id = p.Id,
                Name = p.Name,
                Price = p.Price,
                OldPrice = p.OldPrice,
                IsInStock = p.Stock > 0,
                MainImage = p.MainImage != null ? p.MainImage.ImageUrl : "placeholder.jpg",
                Rating = p.Reviews.Any(r => r.IsApproved) ? (int)p.Reviews.Where(r => r.IsApproved).Average(r => r.Rating) : 0,
                ReviewsCount = p.Reviews.Count(r => r.IsApproved)
            })
            .ToListAsync();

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
    
    public async Task<ProductDetailsDto> GetProductDetailsAsync(int id)
    {
        var product = await _productRepository.GetDetailedByIdAsync(id);
        return new ProductDetailsDto()
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            OldPrice = product.OldPrice,
            Stock = product.Stock,
            IsInStock = product.Stock > 0,
            Rating = product.Reviews.Any(r=>r.IsApproved) ? (int)product.Reviews.Where(r=> r.IsApproved).Average(r => r.Rating) : 0,
            ReviewsCount = product.Reviews.Where(r=>r.IsApproved).ToList().Count,
            ImageURLs = product.Images.Select(i => i.ImageUrl).Take(8).ToList(),
            ProductSpecifications = product.ProductSpecifications
                .Select(ps => new ProductSpecificationDto {Name = ps.SpecificationKey.Name, Value = ps.Value})
                .ToList(),
            CategoryPath = await _categoryService.GetCategoryPathAsync(product.CategoryId)
        };
    }

    public async Task CreateProductAsync(ProductCreateDTO productCreateDTO)
    {
        // 1. Створюємо список усіх зображень (включаючи головне)
        var allImages = productCreateDTO.ImageUrls
            .Take(8)
            .Select(url => new ProductImage { ImageUrl = url, CreatedAt = DateTime.UtcNow })
            .ToList();

        var mainImage = new ProductImage { ImageUrl = productCreateDTO.MainImageUrl, CreatedAt = DateTime.UtcNow };
        allImages.Add(mainImage);

        // 2. Створюємо продукт, АЛЕ не встановлюємо властивість MainImage (об'єкт)
        // Замість цього ми просто додаємо всі картинки в колекцію
        var product = new Product
        {
            Name = productCreateDTO.Name,
            Description = productCreateDTO.Description,
            Price = productCreateDTO.Price,
            Stock = productCreateDTO.Stock,
            CategoryId = productCreateDTO.CategoryId,
            CreatedAt = DateTime.UtcNow,
        
            Images = allImages, // Всі картинки прив'яжуться до ProductId автоматично
        
            ProductSpecifications = productCreateDTO.Specifications
                .Select(spec => new ProductSpecification
                {
                    SpecificationKeyId = spec.SpecificationKeyId,
                    Value = spec.Value,
                }).ToList(),
        };

        // 3. Зберігаємо продукт, щоб він і картинки отримали ID
        await _productRepository.CreateAsync(product);

        // 4. ТЕПЕР, коли у нас є ID картинки, встановлюємо її як головну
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
            .Select(p=> new ProductResponseDTO
            {
                Id = p.Id,
                Name = p.Name,
                Price = p.Price,
                OldPrice = p.OldPrice,
                IsInStock = p.Stock > 0,
                MainImage = p.MainImage != null ? p.MainImage.ImageUrl : "placeholder.jpg",
                Rating = p.Reviews.Any(r=>r.IsApproved) ? (int)p.Reviews.Where(r=> r.IsApproved).Average(r => r.Rating) : 0,
                ReviewsCount = p.Reviews.Where(r=>r.IsApproved).ToList().Count,
            }).ToListAsync();
        return ids
            .Select(id => products.FirstOrDefault(p => p.Id == id))
            .Where(p => p != null)
            .Cast<ProductResponseDTO>()
            .ToList();
    }
}
