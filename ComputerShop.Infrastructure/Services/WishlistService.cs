using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Services;

public class WishlistService : IWishlistService
{
    private readonly IWishlistRepository _wishlistRepository;
    private readonly IProductRepository _productRepository;

    public WishlistService(IWishlistRepository wishlistRepository,  IProductRepository productRepository)
    {
        _wishlistRepository = wishlistRepository;
        _productRepository = productRepository;
    }
    public async Task<List<ProductResponseDTO>> GetWishlistedProductsAsync(int userId)
    {
        return await _wishlistRepository.GetQueryable()
            .Where(x => x.UserId == userId && !x.Product.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .Select(i => new ProductResponseDTO()
            {
                Id = i.ProductId,
                Name = i.Product.Name,
                Price = i.Product.Price,
                OldPrice = i.Product.OldPrice,
                IsInStock = i.Product.Stock > 0,
                MainImage = i.Product.MainImage != null ? i.Product.MainImage.ImageUrl : "placeholder.jpg",
                ReviewsCount = i.Product.Reviews.Count,
                Rating = i.Product.Reviews.Any() ? (int)i.Product.Reviews.Average(r => r.Rating) : 0,
            })
            .ToListAsync();
    }

    public async Task<List<int>> GetWishlistProductIdsAsync(int userId)
    {
        return await _wishlistRepository.GetQueryable()
            .Where(x => x.UserId == userId)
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
        }
        
        return await GetWishlistProductIdsAsync(userId);
    }

    public Task ClearWishlistAsync(int userId)
    {
        throw new NotImplementedException();
    }
}