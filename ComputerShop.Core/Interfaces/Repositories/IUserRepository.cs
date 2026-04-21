using ComputerShop.Core.Models;

namespace ComputerShop.Core.Interfaces;

public interface IUserRepository : IGenericRepository<User>
{
    Task<bool> EmailExists(string email);
    Task<bool> PhoneNumberExists(string phoneNumber);
}