using System.Globalization;
using ComputerShop.Core.DTOs.Stats;
using ComputerShop.Core.Enums;
using ComputerShop.Core.Interfaces;
using ComputerShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Services;

public class StatsService : IStatsService
{
    private readonly ComputerShopDb _context;

    public StatsService(ComputerShopDb context)
    {
        _context = context;
    }

    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(string period)
    {
        DateTime start = GetStartDateFromPeriod(period);
        
        var totalProducts = await _context.Products
            .Where(p => !p.IsDeleted)
            .CountAsync();

        var completedOrdersQuery = _context.Orders
            .Where(o => o.Status == OrderStatus.Completed && o.CreatedAt >= start);

        int salesCount = await completedOrdersQuery.CountAsync();
        
        double totalRevenue = await completedOrdersQuery.SumAsync(o => (double)o.TotalPrice);
        return new DashboardSummaryDto
        {
            Products = totalProducts,
            Sales = salesCount,
            Revenue = totalRevenue
        };
    }

    public async Task<List<SalesChartPointDto>> GetSalesChartAsync(string period)
    {
        DateTime start = GetStartDateFromPeriod(period);

        var dbOrders = await _context.Orders
            .Where(o => o.Status == OrderStatus.Completed && o.CreatedAt >= start)
            .Select(o => new { o.CreatedAt, o.TotalPrice })
            .ToListAsync();

        var orders = dbOrders.Select(o => new
        {
            CreatedAtLocal = o.CreatedAt.ToLocalTime(),
            Price = (decimal)o.TotalPrice 
        }).ToList();

        var result = new List<SalesChartPointDto>();
        var now = DateTime.Now;
        var culture = new CultureInfo("uk-UA");

        switch (period.ToLower())
        {
            case "today":
                var today = now.Date;
                for (int i = 0; i < 24; i++)
                {
                    var hourOrders = orders.Where(o => o.CreatedAtLocal.Date == today && o.CreatedAtLocal.Hour == i).ToList();
                    result.Add(new SalesChartPointDto
                    {
                        Name = $"{i:D2}:00",
                        Sales = hourOrders.Count,
                        Revenue = hourOrders.Sum(o => o.Price)
                    });
                }
                break;

            case "week":
            case "month":
                int days = period.ToLower() == "week" ? 7 : 30;
                for (int i = days - 1; i >= 0; i--)
                {
                    var date = now.Date.AddDays(-i);
                    var dayOrders = orders.Where(o => o.CreatedAtLocal.Date == date).ToList();
                    result.Add(new SalesChartPointDto
                    {
                        Name = date.ToString("dd MMM", culture),
                        Sales = dayOrders.Count,
                        Revenue = dayOrders.Sum(o => o.Price)
                    });
                }
                break;

            case "year":
                for (int i = 11; i >= 0; i--)
                {
                    var monthDate = now.AddMonths(-i);
                    var monthOrders = orders.Where(o => o.CreatedAtLocal.Year == monthDate.Year && o.CreatedAtLocal.Month == monthDate.Month).ToList();
                    result.Add(new SalesChartPointDto
                    {
                        Name = monthDate.ToString("MMM yyyy", culture),
                        Sales = monthOrders.Count,
                        Revenue = monthOrders.Sum(o => o.Price)
                    });
                }
                break;

            case "all":
                if (!orders.Any()) return result;

                int startYear = orders.Min(o => o.CreatedAtLocal.Year);
                int endYear = now.Year;
                for (int y = startYear; y <= endYear; y++)
                {
                    var yearOrders = orders.Where(o => o.CreatedAtLocal.Year == y).ToList();
                    result.Add(new SalesChartPointDto
                    {
                        Name = y.ToString(), 
                        Sales = yearOrders.Count,
                        Revenue = yearOrders.Sum(o => o.Price)
                    });
                }
                break;
        }

        return result;
    }

    private DateTime GetStartDateFromPeriod(string period)
    {
        var now = DateTime.UtcNow;

        return period.ToLower() switch
        {
            "today" => now.Date,
            "week" => now.AddDays(-7),
            "month" => now.AddMonths(-1),
            "year" => now.AddYears(-1),
            "all" => DateTime.MinValue,
            _ => now.AddMonths(-1)
        };
    }
}