using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using ComputerShop.Infrastructure.Data;

namespace ComputerShop.Infrastructure.Repositories;

public class OrderRepository : GenericRepository<Order>, IOrderRepository
{
    public OrderRepository(ComputerShopDb context) : base(context)
    {
    }
}