using ComputerShop.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class NovaPoshtaController : ControllerBase
{
    private readonly INovaPoshtaService _novaPoshtaService;
    public NovaPoshtaController(INovaPoshtaService novaPoshtaService)
    {
        _novaPoshtaService = novaPoshtaService;
    }

    [HttpGet("cities")]
    public async Task<IActionResult> GetCities([FromQuery] string search = "")
    {
        var result = await _novaPoshtaService.GetCitiesAsync(search);
        return Ok(result);
    }

    [HttpGet("warehouses")]
    public async Task<IActionResult> GetWarehouses([FromQuery] string cityRef, [FromQuery] string search = "")
    {
        var result = await _novaPoshtaService.GetWarehousesAsync(cityRef, search);
        return Ok(result);
    }

    [HttpGet("streets")]
    public async Task<IActionResult> GetStreets([FromQuery] string cityRef, [FromQuery] string search = "")
    {
        var result = await _novaPoshtaService.GetStreetsAsync(cityRef, search);
        return Ok(result);
    }
}