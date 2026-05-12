using ComputerShop.Core.DTOs.Stats;
using ComputerShop.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class StatsController : ControllerBase
{
    private readonly IStatsService _statsService;

    public StatsController(IStatsService statsService)
    {
        _statsService = statsService;
    }
    [HttpGet("summary")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<DashboardSummaryDto>> GetSummary([FromQuery] string period = "month")
    {
        try
        {
            var summary = await _statsService.GetDashboardSummaryAsync(period);
            return Ok(summary);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    // Get sales chart?
    [HttpGet("chart")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<SalesChartPointDto>>> GetChart([FromQuery] string period = "month")
    {
        try
        {
            var chartData = await _statsService.GetSalesChartAsync(period);
            return Ok(chartData);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}