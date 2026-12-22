using AutoMapper;
using AutoMapper.QueryableExtensions;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class WishlistService : IWishlistService
{
    private readonly IWishlistRepository _wishlistRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<WishlistService> _logger;
    public WishlistService(IWishlistRepository wishlistRepository,  IProductRepository productRepository, IMapper mapper,  ILogger<WishlistService> logger)
    {
        _wishlistRepository = wishlistRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _logger = logger;
    }
    public async Task<List<ProductResponseDTO>> GetWishlistedProductsAsync(int userId)
    {
        return await _wishlistRepository.GetQueryable()
            .Where(x => x.UserId == userId && !x.Product.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => x.Product)
            .ProjectTo<ProductResponseDTO>(_mapper.ConfigurationProvider)
            .ToListAsync();
    }

    public async Task<List<int>> GetWishlistProductIdsAsync(int userId)
    {
        return await _wishlistRepository.GetQueryable()
            .Where(x => x.UserId == userId && !x.Product.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => x.ProductId)
            .ToListAsync();
    }

    public async Task<List<int>> ToggleWishlistAsync(int userId, int productId)
    {
        var existing = await _wishlistRepository.GetQueryable()
            .FirstOrDefaultAsync(i => i.UserId == userId && i.ProductId == productId);
        if (existing != null)
        {
            await _wishlistRepository.DeleteAsync(existing);
            _logger.LogDebug("Product {ProductId} removed from wishlist by user {UserId}", productId, userId);
        }
        else
        {
            if (!await _productRepository.GetQueryable().AnyAsync(p=>p.Id == productId && !p.IsDeleted))
            {
                throw new NotFoundException($"Product with id {productId} not found");
            }
        
            var item = new WishlistItem()
            {
                UserId = userId,
                ProductId = productId,
                CreatedAt = DateTime.UtcNow
            };
            await _wishlistRepository.CreateAsync(item);
            _logger.LogDebug("Product {ProductId} added to wishlist by user {UserId}", productId, userId);
        }
        
        return await GetWishlistProductIdsAsync(userId);
    }

    public async Task ClearWishlistAsync(int userId)
    {
        await _wishlistRepository.GetQueryable()
            .Where(x => x.UserId == userId)
            .ExecuteDeleteAsync();

        _logger.LogDebug("User {UserId} cleared their wishlist", userId);

    }
}