using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class UserRepository : GenericRepository<User>, IUserRepository
{
    public UserRepository(ComputerShopDb context) : base(context)
    { }
    public async Task<bool> EmailExists(string email)
    {
        var user = await _dbSet.FirstOrDefaultAsync(u => u.Email == email);
        return user != null;
    }

    public async Task<bool> PhoneNumberExists(string phoneNumber)
    {
        var user = await _dbSet.FirstOrDefaultAsync(u => u.PhoneNumber == phoneNumber);
        return user != null;
    }
}