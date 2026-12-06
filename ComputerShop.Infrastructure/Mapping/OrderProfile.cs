using AutoMapper;
using ComputerShop.Core.DTOs.Order;
using ComputerShop.Core.Enums;
using ComputerShop.Core.Models;

namespace ComputerShop.Infrastructure.Mapping;

public class OrderProfile : Profile
{
    public OrderProfile()
    {
        CreateMap<OrderCreateDto, Order>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.UserId, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(_ => DateTime.UtcNow))
            .ForMember(dest => dest.Status, opt => opt.MapFrom(_ => OrderStatus.Packing))
            .ForMember(dest => dest.TotalPrice, opt => opt.Ignore())
            .ForMember(dest => dest.TrackingNumber, opt => opt.Ignore())
            .ForMember(dest => dest.OrderItems, opt => opt.Ignore())
            .ForMember(dest => dest.WarehouseName, opt => opt.NullSubstitute(""));
        CreateMap<OrderStatusUpdateDto, Order>(MemberList.Source)
            .ForMember(dest => dest.TrackingNumber, opt => opt.Condition(src => src.TrackingNumber != null));
        CreateMap<Order, OrderResponseDto>()
            .ForMember(dest => dest.OrderId, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.RecepientName, opt => opt.MapFrom(src =>
                src.Surname + " " + src.Name + (src.Patronymic != null ? " " + src.Patronymic : "")))
            .ForMember(dest => dest.RecepientPhone, opt => opt.MapFrom(src => src.Phone))
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
            .ForMember(dest => dest.PaymentMethod, opt => opt.MapFrom(src => src.PaymentMethod.ToString()))
            .ForMember(dest => dest.DeliveryMethod, opt => opt.MapFrom(src => src.DeliveryMethod.ToString()))
            .ForMember(dest => dest.DeliveryAddress, opt => opt.MapFrom(src =>
                !string.IsNullOrEmpty(src.WarehouseName)
                    ? src.CityName + ", " + src.WarehouseName
                    : src.CityName + ", вул. " + src.StreetName + (src.House != null ? ", буд. " + src.House : "")))
            .ForMember(dest => dest.Items, opt => opt.MapFrom(src => src.OrderItems));
        CreateMap<OrderProduct, OrderItemResponseDto>()
            .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.ProductId))
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Product.Name))
            .ForMember(dest => dest.ItemTotal, opt => opt.MapFrom(src => src.Price * src.Quantity))
            .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src =>
                src.Product.MainImage != null ? src.Product.MainImage.ImageUrl : "placeholder.jpg"));

    }
}