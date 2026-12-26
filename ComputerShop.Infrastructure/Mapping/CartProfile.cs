using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Infrastructure.Mapping;

public class CartProfile: Profile
{
    public CartProfile()
    {
        CreateMap<CartItem, CartItemResponseDTO>()
            .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.ProductId))
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Product.Name))
            .ForMember(dest => dest.Price, opt => opt.MapFrom(src => src.Product.Price))
            .ForMember(dest => dest.OldPrice, opt => opt.MapFrom(src => src.Product.OldPrice))
            .ForMember(dest => dest.Stock, opt => opt.MapFrom(src => src.Product.Stock))
            .ForMember(dest => dest.IsInStock, opt => opt.MapFrom(src => src.Product.Stock > 0))
            .ForMember(dest => dest.MainImage, opt => opt.MapFrom(src =>
                src.Product.MainImage != null ? src.Product.MainImage.ImageUrl : "placeholder.jpg"))
            .ForMember(dest => dest.TotalItemPrice, opt => opt.MapFrom(src => src.Product.Price * src.Quantity));

    }
}