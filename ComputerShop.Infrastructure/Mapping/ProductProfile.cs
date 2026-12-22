using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Infrastructure.Mapping;

public class ProductProfile : Profile
{
    public ProductProfile()
    {
        CreateMap<Product, ProductResponseDTO>()
            .ForMember(dest => dest.IsInStock, opt => opt.MapFrom(src => src.Stock > 0))
            .ForMember(dest => dest.MainImage, opt => opt.MapFrom(src => 
                src.MainImage != null ? src.MainImage.ImageUrl : "placeholder.jpg"))
            .ForMember(dest => dest.Rating, opt => opt.MapFrom(src => 
                src.Reviews.Any(r => r.IsApproved) ? (int)src.Reviews.Where(r => r.IsApproved).Average(r => r.Rating) : 0))
            .ForMember(dest => dest.ReviewsCount, opt => opt.MapFrom(src => 
                src.Reviews.Count(r => r.IsApproved)));

        CreateMap<Product, ProductDetailsDto>()
            .IncludeBase<Product, ProductResponseDTO>()
            .ForMember(dest => dest.CategoryPath, opt => opt.Ignore())
            .ForMember(dest => dest.Stock, opt => opt.MapFrom(src => src.Stock))
            .ForMember(dest => dest.ImageURLs, opt => opt.MapFrom(src => 
                src.Images.Select(i => i.ImageUrl).Take(8).ToList()))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => src.CreatedAt))
            .ForMember(dest => dest.ProductSpecifications, opt => opt.MapFrom(src => src.ProductSpecifications));

        CreateMap<ProductSpecification, ProductSpecificationDto>()
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.SpecificationKey.Name))
            .ForMember(dest => dest.Value, opt => opt.MapFrom(src => src.Value));
            
        CreateMap<ProductCreateDTO, Product>()
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(_ => DateTime.UtcNow))
            .ForMember(dest => dest.ProductSpecifications, opt => opt.MapFrom(src => src.Specifications));

        CreateMap<SpecificationValueDTO, ProductSpecification>();
        
        CreateMap<ProductSpecification, SpecificationValueDTO>();

        CreateMap<Product, ProductUpdateResponseDto>()
            .ForMember(dest => dest.Price, opt => opt.MapFrom(src => src.OldPrice ?? src.Price))
            .ForMember(dest => dest.ImageUrls, opt => opt.MapFrom(src => 
                src.Images.Select(i => i.ImageUrl).ToList()))
            .ForMember(dest => dest.Specifications, opt => opt.MapFrom(src => 
                src.ProductSpecifications));
        
        CreateMap<Product, ComparisonProductResponseDTO>()
            .IncludeBase<Product, ProductResponseDTO>();
    }
}