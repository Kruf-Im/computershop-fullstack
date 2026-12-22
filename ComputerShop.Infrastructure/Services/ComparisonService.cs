using AutoMapper;
using AutoMapper.QueryableExtensions;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class ComparisonService : IComparisonService
{
    private const int MaxComparisonItems = 4;
    private readonly IComparisonRepository _comparisonRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<ComparisonService> _logger;
    public ComparisonService(IComparisonRepository comparisonRepository, IProductRepository productRepository, IMapper mapper,  ILogger<ComparisonService> logger)
    {
        _comparisonRepository = comparisonRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<List<ComparisonProductResponseDTO>> GetComparisonProductsAsync(int userId)
    {
        return await _comparisonRepository.GetQueryable()
            .Where(x => x.UserId == userId && !x.Product.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => x.Product)
            .ProjectTo<ComparisonProductResponseDTO>(_mapper.ConfigurationProvider)
            .ToListAsync();
    }

    public async Task<List<int>> GetComparisonProductIdsAsync(int userId)
    {
        return await _comparisonRepository.GetQueryable()
            .Where(x => x.UserId == userId && !x.Product.IsDeleted)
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
            if (currentItems.Count >= MaxComparisonItems)
            {
                var toRemove = currentItems.Count - MaxComparisonItems+1;
                if (toRemove > 0)
                    await _comparisonRepository.DeleteRangeAsync(currentItems.Take(toRemove).ToList());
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
        await _comparisonRepository.GetQueryable()
            .Where(i => i.UserId == userId)
            .ExecuteDeleteAsync();
        _logger.LogDebug("User {UserId} cleared comparison products", userId);
    }
}