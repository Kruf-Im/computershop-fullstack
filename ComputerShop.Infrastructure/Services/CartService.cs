using ComputerShop.Core.DTOs;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.Extensions.Logging;

namespace ComputerShop.Infrastructure.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    private readonly ILogger<CartService> _logger;
    public CartService(ICartRepository cartRepository, IProductRepository productRepository, ILogger<CartService> logger)
    {
        _cartRepository = cartRepository;
        _productRepository = productRepository;
        _logger = logger;
    }
    
    public async Task<CartResponseDTO> GetCart(int userId)
    {
        var cart = await _cartRepository.FindCartByUserId(userId);
        if (cart == null || cart.Items.Count == 0)
        {
            return new CartResponseDTO(){Items = new List<CartItemResponseDTO>(), TotalSum = 0 };
        }
        var response = new CartResponseDTO()
        {
            Items = cart.Items.Select(c => new CartItemResponseDTO()
            {
                Id = c.ProductId,
                Name = c.Product.Name,
                Price = c.Product.Price,
                OldPrice = c.Product.OldPrice,
                Quantity = c.Quantity,
                Stock = c.Product.Stock,
                IsInStock = c.Product.Stock > 0,
                MainImage = c.Product.MainImage?.ImageUrl ?? "placeholder.jpg",
                TotalItemPrice = c.Product.Price * c.Quantity,
            }).ToList(),
        };
        response.TotalSum = response.Items.Sum(i => i.TotalItemPrice);
        return response;
    }

    public async Task<int> AddToCartAsync(int userId, int productId)
    {
        var cart = await _cartRepository.FindCartByUserId(userId);
        if (cart == null)
        {
            cart = new Cart() { UserId = userId, Items = new List<CartItem>(), CreatedAt = DateTime.UtcNow };
            await _cartRepository.CreateAsync(cart);
            cart = await _cartRepository.FindCartByUserId(userId);
        }
        var product = await _productRepository.GetByIdAsync(productId);
        if (product == null) 
            throw new NotFoundException("Product not found");
        
        var existingProduct = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        if (existingProduct != null)
        {
            if (existingProduct.Quantity + 1 > product.Stock)
                throw new OutOfStockException("Not enough stock");

            existingProduct.Quantity++;
        }
        else
        {
            if (product.Stock < 1)
                throw new OutOfStockException("Product out of stock");
            cart.Items.Add(new CartItem() { ProductId = productId, Quantity = 1 });
        }
        await _cartRepository.UpdateAsync(cart);
        _logger.LogDebug("Product {ProductId} was added to cart by User {UserId}", product.Id, userId);
        return cart.Items.Count;;
    }

    public async Task<int> UpdateQuantityAsync(int userId, int productId, int quantity)
    {
        var cart = await _cartRepository.FindCartByUserId(userId);
        if (cart == null) 
            return 0;
        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        if (item == null)
            return cart.Items.Count;
        if (quantity <= 0)
        {
            cart.Items.Remove(item);
        }
        else
        {
            if (quantity > item.Product.Stock)
                throw new OutOfStockException("Not enough stock");
            item.Quantity = quantity;
        }
        await _cartRepository.UpdateAsync(cart);
        _logger.LogDebug("Product {ProductId} was updated with {Quantity} quantity in User's {UserId} cart", item.ProductId, quantity, userId);
        return cart.Items.Count;
    }

    public async Task<int> RemoveFromCartAsync(int userId, int productId)
    {
        var cart = await _cartRepository.FindCartByUserId(userId);
        if (cart == null) 
            return 0;
        var item = cart?.Items.FirstOrDefault(i => i.ProductId == productId);
        if (item != null)
        {
            cart.Items.Remove(item);
            await _cartRepository.UpdateAsync(cart);
            _logger.LogDebug("Product {ProductId} removed from cart by User {UserId}",  productId, userId);
        }
        return cart.Items.Count;
    }

    public async Task<int> ClearCartAsync(int userId)
    {
        var cart  = await _cartRepository.FindCartByUserId(userId);
        if (cart == null || cart.Items.Count == 0)
            return 0;
        cart.Items.Clear();
        await _cartRepository.UpdateAsync(cart);
        
        _logger.LogDebug("User {UserId} cleared their cart", userId);
        return cart.Items.Count;
    }

    public async Task<List<int>> GetCartIdsAsync(int userId)
    {
        var cart = await _cartRepository.FindCartByUserId(userId);
    
        if (cart == null || cart.Items == null)
        {
            return new List<int>();
        }
        return cart.Items
            .Select(i => i.ProductId)
            .ToList();
    }
}