using ComputerShop.Core.DTOs.Stats;

namespace ComputerShop.Core.Interfaces;

public interface IStatsService
{
    Task<DashboardSummaryDto> GetDashboardSummaryAsync(string period);
    Task<List<SalesChartPointDto>> GetSalesChartAsync(string period);
}