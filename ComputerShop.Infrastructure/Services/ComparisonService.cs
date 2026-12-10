using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class ComparisonService : IComparisonService
{
    private readonly IComparisonRepository _comparisonRepository;
    private readonly IProductRepository _productRepository;
    private readonly ILogger<ComparisonService> _logger;
    public ComparisonService(IComparisonRepository comparisonRepository, IProductRepository productRepository,  ILogger<ComparisonService> logger)
    {
        _comparisonRepository = comparisonRepository;
        _productRepository = productRepository;
        _logger = logger;
    }

    public async Task<List<ComparisonProductResponseDTO>> GetComparisonProductsAsync(int userId)
    {
        return await _comparisonRepository.GetQueryable()
            .Where(x => x.UserId == userId && !x.Product.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .Select(i => new ComparisonProductResponseDTO
            {
                Id = i.ProductId,
                Name = i.Product.Name,
                Price = i.Product.Price,
                OldPrice = i.Product.OldPrice,
                Stock = i.Product.Stock,
                IsInStock = i.Product.Stock > 0,
                MainImage = i.Product.MainImage != null ? i.Product.MainImage.ImageUrl : "placeholder.jpg",
                ReviewsCount = i.Product.Reviews.Count,
                Rating = i.Product.Reviews.Any() ? (int)i.Product.Reviews.Average(r => r.Rating) : 0,
                ProductSpecifications = i.Product.ProductSpecifications.Select(ps => new ProductSpecificationDto
                {
                    Name = ps.SpecificationKey.Name,
                    Value = ps.Value
                }).ToList()
            })
            .ToListAsync();
    }

    public async Task<List<int>> GetComparisonProductIdsAsync(int userId)
    {
        return await _comparisonRepository.GetQueryable()
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => x.ProductId)
            .ToListAsync();
    }

    public async Task<List<int>> ToggleComparisonProductAsync(int userId, int productId)
    {
        var existing = await _comparisonRepository.GetQueryable()
            .FirstOrDefaultAsync(i => i.UserId == userId && i.ProductId == productId);
        if (existing != null)
        {
            await _comparisonRepository.DeleteAsync(existing);
            _logger.LogDebug("User {UserId} removed product {ProductId} from comparison", userId, productId);
        }
        else
        {
            if (!await _productRepository.GetQueryable().AnyAsync(p=>p.Id == productId && !p.IsDeleted))
            {
                throw new NotFoundException($"Product with id {productId} not found");
            }
        
            var currentItems = await _comparisonRepository.GetQueryable()
                .Where(i => i.UserId == userId)
                .OrderBy(i => i.CreatedAt)
                .ToListAsync();
            if (currentItems.Count >= 4)
            {
                await _comparisonRepository.DeleteAsync(currentItems.First());
            }
        
            var item = new ComparisonItem()
            {
                UserId = userId,
                ProductId = productId,
                CreatedAt = DateTime.UtcNow
            };
            await _comparisonRepository.CreateAsync(item);
            _logger.LogDebug("User {UserId} added product {ProductId} to comparison", userId, productId);
        }
        
        return await GetComparisonProductIdsAsync(userId);
    }

    public async Task ClearComparisonProductsAsync(int userId)
    {
        var currentItems = await _comparisonRepository.GetQueryable()
            .Where(i => i.UserId == userId)
            .ToListAsync();
        await _comparisonRepository.DeleteRangeAsync(currentItems);
        _logger.LogDebug("User {UserId} cleared comparison products", userId);
    }
}