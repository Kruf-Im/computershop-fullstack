using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Infrastructure.Mapping;

public class CategoryProfile:Profile
{
    public CategoryProfile()
    {
        CreateMap<CategoryCreateDto, Category>(MemberList.Source)
            .ForMember(dest => dest.ParentCategoryId, opt => opt.MapFrom(src=> src.ParentCategoryId == 0 ? (int?)null : src.ParentCategoryId));
        CreateMap<CategoryUpdateDto, Category>(MemberList.Source)
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.ParentCategoryId, opt => opt.MapFrom(src => src.ParentCategoryId == 0 ? (int?)null : src.ParentCategoryId));

        CreateMap<Category, CategoryDto>();
        CreateMap<SpecificationKey, SpecificationResponseDto>();
    }
}