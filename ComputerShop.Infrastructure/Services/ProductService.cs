using AutoMapper;
using AutoMapper.QueryableExtensions;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Search;
using ComputerShop.Core.Enums;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly ICategoryService _categoryService;
    private readonly IMapper _mapper;
    private readonly ILogger<ProductService> _logger;
    public ProductService(IProductRepository productRepository, ICategoryRepository categoryRepository, ICategoryService categoryService, IMapper mapper,  ILogger<ProductService> logger)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _categoryService = categoryService;
        _mapper = mapper;
        _logger = logger;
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
        var filterOptionsQuery  = _productRepository.GetQueryable()
            .Where(p => !p.IsDeleted)
            .AsNoTracking();
        
        if (filter.CategoryId.HasValue)
        {
            if (!await _categoryRepository.ExistsAsync(filter.CategoryId.Value))
                throw new NotFoundException("Category not found");
            
            var categoryIds = await _categoryService.GetCategoryAndChildrenIdsAsync(filter.CategoryId.Value);
            filterOptionsQuery = filterOptionsQuery.Where(p => categoryIds.Contains(p.CategoryId));
        }
        
        if (!string.IsNullOrEmpty(filter.Search))
        {
            var searchTerm = filter.Search.Trim().ToLower();

            filterOptionsQuery = filterOptionsQuery.Where(p => 
                p.Name.ToLower().Contains(searchTerm) || 
                (p.Description != null && p.Description.ToLower().Contains(searchTerm)) ||
                (p.Category != null && p.Category.Name.ToLower().Contains(searchTerm))
            );
        }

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
                : new List<CategoryDto>(),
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
                .ThenByDescending(p=> p.Reviews.Count(r => r.IsApproved)),
            "top_sales" => orderedQuery.ThenByDescending(p => p.OrderProducts
                .Where(oi=> oi.Order.Status == OrderStatus.Completed)
                .Sum(oi => oi.Quantity)),
            "trending" => orderedQuery.ThenByDescending(p => p.CartItems.Count),
            "newest" => orderedQuery.ThenByDescending(p => p.Id),
            _ => orderedQuery.ThenByDescending(p => p.Id)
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

    public async Task<ProductUpdateResponseDto> GetProductAdminAsync(int id)
    {
        var productDto = await _productRepository.GetQueryable()
            .IgnoreQueryFilters()
            .Where(p => p.Id == id)
            .ProjectTo<ProductUpdateResponseDto>(_mapper.ConfigurationProvider)
            .FirstOrDefaultAsync();

        if (productDto == null)
            throw new NotFoundException("Product not found");

        return productDto;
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
            var searchTerm = filter.Search.Trim().ToLower();

            query = query.Where(p => 
                p.Name.ToLower().Contains(searchTerm) || 
                (p.Category != null && p.Category.Name.ToLower().Contains(searchTerm))
            );
        }

        var orderedQuery = query.OrderByDescending(p => p.Id);

        var totalCount = await orderedQuery.CountAsync();

        var products = await orderedQuery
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
            throw new NotFoundException("Product not found");
        var oldStock = product.Stock;
        product.Stock = dto.Stock;
        await _productRepository.UpdateAsync(product);
        _logger.LogInformation("Product {ProductId} stock changed from {OldStock} to {NewStock}",
            id, oldStock, dto.Stock);
    }

    public async Task UpdateDiscountAsync(int id, UpdateDiscountDto dto)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            throw new NotFoundException("Product not found");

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
                throw new BadRequestException("Discounted price must be lesser than old price");
            }

            product.Price = dto.DiscountedPrice.Value;
        }
        await _productRepository.UpdateAsync(product);
        if (dto.DiscountedPrice.HasValue)
            _logger.LogInformation("Discount set on product {ProductId}: {OldPrice} -> {Price}",
                id, product.OldPrice, product.Price);
        else
            _logger.LogInformation("Discount removed from product {ProductId}, price {Price}",
                id, product.Price);
    }

    public async Task<ProductDetailsDto> GetProductDetailsAsync(int id)
    {
        var product = await _productRepository.GetQueryable()
            .Include(p => p.Images)
            .Include(p => p.ProductSpecifications)
            .ThenInclude(sp => sp.SpecificationKey)
            .Include(p=>p.Reviews)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (product == null || product.IsDeleted)
            throw new NotFoundException("Product not found");
        var dto = _mapper.Map<ProductDetailsDto>(product);
        dto.CategoryPath = await _categoryService.GetCategoryPathAsync(product.CategoryId);
        return dto;
    }

    public async Task CreateProductAsync(ProductCreateDTO dto)
    {
        if (!await _categoryRepository.ExistsAsync(dto.CategoryId))
            throw new NotFoundException("Category not found");
        
        var allImages = dto.ImageUrls
            .Take(8)
            .Select(url => new ProductImage { ImageUrl = url, CreatedAt = DateTime.UtcNow })
            .ToList();

        var mainImage = allImages.First();
        var product = _mapper.Map<Product>(dto);
        product.CreatedAt = DateTime.UtcNow;
        product.Images = allImages;
        product.ProductSpecifications = dto.Specifications
            .Select(spec => new ProductSpecification
            {
                SpecificationKeyId = spec.SpecificationKeyId,
                Value = spec.Value,
            }).ToList();

        await _productRepository.CreateAsync(product);

        product.MainImageId = mainImage.Id; 
        await _productRepository.UpdateAsync(product);
        _logger.LogInformation("Product {ProductId} created in category {CategoryId}",
            product.Id, product.CategoryId);
    }

    public async Task UpdateProductAsync(int id, ProductUpdateDto dto)
    {
        if (dto.CategoryId.HasValue && !await _categoryRepository.ExistsAsync(dto.CategoryId.Value))
            throw new NotFoundException("Category not found");
        
        var product = await _productRepository.GetQueryable()
            .Include(p => p.Images)
            .Include(p => p.ProductSpecifications)
            .ThenInclude(sp => sp.SpecificationKey)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null || product.IsDeleted)
            throw new NotFoundException("Product not found");
        
        if(!string.IsNullOrEmpty(dto.Name))
            product.Name = dto.Name;
        
        product.Description = dto.Description;

        if (dto.Price.HasValue)
        {
            if (product.OldPrice.HasValue)
            {
                product.OldPrice = dto.Price.Value;
                if (product.OldPrice <= product.Price)
                {
                    product.Price = product.OldPrice.Value;
                    product.OldPrice = null;
                }
            }
            else
            {
                product.Price = dto.Price.Value;
            }
        }
        if (dto.Stock.HasValue)
            product.Stock = dto.Stock.Value;
        bool categoryChanged = dto.CategoryId.HasValue && dto.CategoryId.Value != product.CategoryId;
        if (categoryChanged)
            product.CategoryId = dto.CategoryId.Value;

        if (dto.ProductSpecifications != null)
        {
            product.ProductSpecifications.Clear();
            var specifications = dto.ProductSpecifications.Select(s => new ProductSpecification
            {
                SpecificationKeyId = s.SpecificationKeyId, 
                Value = s.Value
            }).ToList();
            product.ProductSpecifications = specifications;
        }
        else if (categoryChanged)
        {
            product.ProductSpecifications.Clear();
        }

        if (dto.ImageURLs != null && dto.ImageURLs.Any())
        {
            var currentUrls = product.Images
                .OrderBy(i => i.Id)
                .Select(i => i.ImageUrl)
                .ToList();
            bool imagesChanged = !currentUrls.SequenceEqual(dto.ImageURLs);

            if (imagesChanged)
            {
                product.MainImageId = null;
                product.Images.Clear();
            
                var newImages = dto.ImageURLs
                    .Take(8)
                    .Select(url => new ProductImage 
                    { 
                        ImageUrl = url, 
                        CreatedAt = DateTime.UtcNow 
                    }).ToList();
            
                product.Images.AddRange(newImages);
                await _productRepository.UpdateAsync(product);
                product.MainImageId = product.Images.First().Id;
            }
        }
        await _productRepository.UpdateAsync(product);
        _logger.LogInformation("Product {ProductId} updated", id);
    }

    public async Task SoftDeleteProductAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            throw new NotFoundException("Product not found");
        
        product.IsDeleted = true;
        await _productRepository.UpdateAsync(product);
        _logger.LogInformation("Product {ProductId} soft-deleted", id);
    }

    public async Task RestoreProductAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
            throw new NotFoundException("Product not found");
        
        product.IsDeleted = false;
        await _productRepository.UpdateAsync(product);
        _logger.LogInformation("Product {ProductId} restored", id);
    }

    public async Task<List<ProductResponseDTO>> GetProductsByIdsAsync(List<int> ids)
    {
        var products = await _productRepository.GetQueryable()
            .Include(p => p.Images)
            .Include(p => p.ProductSpecifications)
            .ThenInclude(sp => sp.SpecificationKey)
            .Include(p=>p.Reviews)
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
