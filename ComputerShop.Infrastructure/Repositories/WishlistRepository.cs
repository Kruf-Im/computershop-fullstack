using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;

namespace ComputerShop.Infrastructure.Repositories;

public class WishlistRepository : GenericRepository<WishlistItem>, IWishlistRepository
{
    public WishlistRepository(ComputerShopDb context) : base(context)
    {
    }
}