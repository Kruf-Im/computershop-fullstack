using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Repositories;

public class AuthRepository : GenericRepository<User>, IAuthRepository
{
    public AuthRepository(ComputerShopDb dbContext) : base(dbContext)
    { }
    
    public async Task<User?> GetByEmailAsync(string email)
    {
        return await _dbSet.FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<User?> GetByPhoneAsync(string phonenumber)
    {
        return await _dbSet.FirstOrDefaultAsync(u => u.PhoneNumber == phonenumber);
    }
}