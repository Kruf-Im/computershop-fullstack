using AutoMapper;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Models;

namespace ComputerShop.Infrastructure.Mapping;

public class UserProfile : Profile
{
    public UserProfile()
    {
        CreateMap<UserRegisterDTO, User>(MemberList.Source)
            .ForSourceMember(src => src.Password, opt => opt.DoNotValidate())
            .ForSourceMember(src => src.PasswordConfirm, opt => opt.DoNotValidate());

        CreateMap<User, UserResponseDto>()
            .ForMember(dest => dest.Token, opt => opt.Ignore());
        
        CreateMap<User, UserAdminResponseDto>()
            .ForMember(dest => dest.UserId, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.Phone, opt => opt.MapFrom(src => src.PhoneNumber));

        CreateMap<UserUpdateDTO, User>(MemberList.Source);
    }
}