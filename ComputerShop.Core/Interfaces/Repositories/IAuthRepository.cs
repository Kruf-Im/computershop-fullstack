using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IAuthRepository : IGenericRepository<User>
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByPhoneAsync(string phonenumber);
}