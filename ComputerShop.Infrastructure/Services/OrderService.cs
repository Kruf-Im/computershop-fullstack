using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Order;
using ComputerShop.Core.Enums;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    public OrderService(IOrderRepository orderRepository, ICartRepository cartRepository, IProductRepository productRepository)
    {
        _orderRepository = orderRepository;
        _cartRepository = cartRepository;
        _productRepository = productRepository;
    }

    public async Task<PagedResponseDto<OrderResponseDto>> GetUserOrdersAsync(int userId, OrderFilterDto filter)
    {
        var query = _orderRepository.GetQueryable()
            .Where(x => x.UserId == userId);
        if (filter.Status.HasValue)
        {
            query = query.Where(x => x.Status == filter.Status.Value);
        }

        query = filter.SortOrder switch
        {
            "asc" => query.OrderBy(x => x.CreatedAt),
            "desc" => query.OrderByDescending(x => x.CreatedAt),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };
        int totalCount = await query.CountAsync();
        int totalPages = (int)Math.Ceiling(totalCount / (decimal)filter.PageSize);
        
        var orders = await query
            .Include(x => x.OrderItems)
                .ThenInclude(x => x.Product)
                    .ThenInclude(p => p.MainImage)
            .Skip((filter.PageNumber-1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        var response = orders.Select(o => new OrderResponseDto
        {
            OrderId = o.Id,
            RecepientName = $"{o.Surname} {o.Name} {o.Patronymic ?? ""}",
            RecepientPhone = o.Phone,
            TotalPrice = o.TotalPrice,
            Status = o.Status.ToString(),
            PaymentMethod = o.PaymentMethod.ToString(),
            DeliveryMethod = o.DeliveryMethod.ToString(),
            DeliveryAddress = o.DeliveryMethod == DeliveryMethod.Courier 
                ? $"{o.CityName}, {o.StreetName}, буд. {o.House}" 
                : $"{o.CityName}, {o.WarehouseName}",
            CreatedAt = o.CreatedAt,
            TrackingNumber = o.TrackingNumber,
            Items = o.OrderItems.Select(oi => new OrderItemResponseDto()
            {
                Id = oi.ProductId,
                Name = oi.Product.Name,
                ImageUrl = oi.Product.MainImage.ImageUrl,
                Price = oi.Price,
                Quantity = oi.Quantity,
                ItemTotal = oi.Price * oi.Quantity
            }).ToList()
        }).ToList();
        return new PagedResponseDto<OrderResponseDto>
        {
            Items = response,
            TotalCount = totalCount,
            TotalPages = totalPages,
            CurrentPage = filter.PageNumber,
        };
    }

    public async Task<PagedResponseDto<OrderResponseDto>> GetAllOrdersAsync(OrderFilterDto filter)
    {
        var query = _orderRepository.GetQueryable();
        if (filter.Status.HasValue)
        {
            query = query.Where(x => x.Status == filter.Status.Value);
        }

        query = filter.SortOrder switch
        {
            "asc" => query.OrderBy(x => x.CreatedAt),
            "desc" => query.OrderByDescending(x => x.CreatedAt),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };
        int totalCount = await query.CountAsync();
        int totalPages = (int)Math.Ceiling(totalCount / (decimal)filter.PageSize);
        
        var orders = await query
            .Include(x => x.OrderItems)
                .ThenInclude(x => x.Product)
                    .ThenInclude(p => p.MainImage)
            .Skip((filter.PageNumber-1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        var response = orders.Select(o => new OrderResponseDto
        {
            OrderId = o.Id,
            RecepientName = $"{o.Surname} {o.Name} {o.Patronymic ?? ""}",
            RecepientPhone = o.Phone,
            TotalPrice = o.TotalPrice,
            Status = o.Status.ToString(),
            PaymentMethod = o.PaymentMethod.ToString(),
            DeliveryMethod = o.DeliveryMethod.ToString(),
            DeliveryAddress = o.DeliveryMethod == DeliveryMethod.Courier 
                ? $"{o.CityName}, {o.StreetName}, буд. {o.House}" 
                : $"{o.CityName}, {o.WarehouseName}",
            CreatedAt = o.CreatedAt,
            TrackingNumber = o.TrackingNumber,
            Items = o.OrderItems.Select(oi => new OrderItemResponseDto()
            {
                Id = oi.ProductId,
                Name = oi.Product.Name,
                ImageUrl = oi.Product.MainImage.ImageUrl,
                Price = oi.Price,
                Quantity = oi.Quantity,
                ItemTotal = oi.Price * oi.Quantity
            }).ToList()
        }).ToList();
        return new PagedResponseDto<OrderResponseDto>
        {
            Items = response,
            TotalCount = totalCount,
            TotalPages = totalPages,
            CurrentPage = filter.PageNumber,
        };
    }

    public async Task CreateOrderAsync(int userId, OrderCreateDto dto)
    {
        var cart = await _cartRepository.FindCartByUserId(userId);
        if (cart == null || !cart.Items.Any())
        {
            throw new Exception("Ваш кошик порожній");
        }

        var validationErrors = new List<string>();
        bool cartUpdated = false;

        foreach (var item in cart.Items)
        {
            if (item.Quantity > item.Product.Stock)
            {
                validationErrors.Add($"Товару '{item.Product.Name}' недостатньо на складі. Доступно: {item.Product.Stock} шт.");
                
                item.Quantity = item.Product.Stock;
                cartUpdated = true;
            }
        }
        if (validationErrors.Any())
        {
            if (cartUpdated)
            {
                cart.Items.RemoveAll(x => x.Quantity <= 0);
                await _cartRepository.UpdateAsync(cart);
            }
            
            throw new Exception(string.Join(" ", validationErrors));
        }

        var order = new Order
        {
            UserId = userId,
            CreatedAt = DateTime.UtcNow,
            Status = OrderStatus.Packing,
            DeliveryMethod = dto.DeliveryMethod,
            PaymentMethod = dto.PaymentMethod,
            CityRef = dto.CityRef,
            CityName = dto.CityName,
            WarehouseRef = dto.WarehouseRef,
            WarehouseName = dto.WarehouseName ?? "",
            StreetRef = dto.StreetRef,
            StreetName = dto.StreetName,
            House = dto.House,
            Name = dto.Name,
            Surname = dto.Surname,
            Patronymic = dto.Patronymic,
            Phone = dto.Phone,
            OrderItems = cart.Items.Select(c => new OrderProduct
            {
                ProductId = c.ProductId,
                Quantity = c.Quantity,
                Price = c.Product.Price
            }).ToList()
        };

        order.TotalPrice = order.OrderItems.Sum(x => x.Price * x.Quantity);

        foreach (var item in cart.Items)
        {
            item.Product.Stock -= item.Quantity;
            await _productRepository.UpdateAsync(item.Product);
        }

        await _orderRepository.CreateAsync(order);
        
        cart.Items.Clear();
        await _cartRepository.UpdateAsync(cart);
    }

    public async Task UpdateOrderStatusAsync(int orderId, OrderStatusUpdateDto dto)
    {
        var order = await _orderRepository.GetQueryable()
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId);

        if (order == null)
            throw new Exception("Замовлення не знайдено");
            
        if (order.Status == dto.Status)
            return;

        if (dto.Status == OrderStatus.Shipping || dto.Status == OrderStatus.Delivered || dto.Status == OrderStatus.Completed)
        {
            if (string.IsNullOrWhiteSpace(dto.TrackingNumber) && string.IsNullOrWhiteSpace(order.TrackingNumber))
                throw new Exception("Будь ласка, введіть ТТН для зміни статусу");

            if (!string.IsNullOrWhiteSpace(dto.TrackingNumber))
            {
                var ttn = dto.TrackingNumber.Trim();
                var exists = await _orderRepository.GetQueryable()
                    .AnyAsync(o => o.TrackingNumber == ttn && o.Id != orderId);

                if (exists)
                    throw new Exception("Цей номер ТТН вже присвоєно іншому замовленню!");

                order.TrackingNumber = ttn;
            }
        }

        if (dto.Status == OrderStatus.Packing)
        {
            order.TrackingNumber = null;
        }
        
        if (dto.Status == OrderStatus.Cancelled && order.Status != OrderStatus.Cancelled)
        {
            await ReturnOrderStock(order);
        }
        else if (order.Status == OrderStatus.Cancelled && dto.Status != OrderStatus.Cancelled)
        {
            await DeductOrderStock(order);
        }
        
        order.Status = dto.Status;
        await _orderRepository.UpdateAsync(order);
    }

    public async Task CancelOrderAsync(int orderId, int userId)
    {
        var order = await _orderRepository.GetQueryable()
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId);
        if (order == null || order.UserId != userId)
            throw new Exception("Замовлення не знайдено");
        if (order.Status != OrderStatus.Packing)
            throw new Exception("Замовлення неможна скасувати якщо його вже відправили");
        await ReturnOrderStock(order);
        order.Status = OrderStatus.Cancelled;
        await _orderRepository.UpdateAsync(order);
    }

    private async Task ReturnOrderStock(Order order)
    {
        foreach (var item in order.OrderItems)
        {
            item.Product.Stock += item.Quantity;
            await _productRepository.UpdateAsync(item.Product);
        }
    }
    private async Task DeductOrderStock(Order order)
    {
        var errors = new List<string>();
        foreach (var item in order.OrderItems)
        {
            if (item.Product.Stock < item.Quantity)
            {
                errors.Add($"Недостатньо товару '{item.Product.Name}' на складі. Доступно: {item.Product.Stock} шт., потрібно: {item.Quantity} шт.");
            }
        }

        if (errors.Any())
        {
            throw new Exception(string.Join(" ", errors));
        }

        foreach (var item in order.OrderItems)
        {
            item.Product.Stock -= item.Quantity;
            await _productRepository.UpdateAsync(item.Product);
        }
    }
}