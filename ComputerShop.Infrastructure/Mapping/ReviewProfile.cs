using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Infrastructure.Mapping;

public class ReviewProfile : Profile
{
    public ReviewProfile()
    {
        CreateMap<ReviewCreateDTO, Review>(MemberList.Source);
        CreateMap<ReviewUpdateDTO, Review>(MemberList.Source);
        
        CreateMap<Review, ReviewResponseDTO>();
        CreateMap<Review, ReviewAdminResponseDTO>();
    }
}