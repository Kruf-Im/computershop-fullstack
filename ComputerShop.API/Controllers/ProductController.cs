using ComputerShop.Core.DTOs;
using ComputerShop.Core.DTOs.Search;
using ComputerShop.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class ProductController : ControllerBase
{
    private readonly IProductService _productService;
    public ProductController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet("homepage")]
    public async Task<ActionResult<HomepageDTO>> GetHomepage()
    {
        var topSales = await _productService.GetTopSalesAsync();
        var trending = await _productService.GetTrendingAsync();
        var highestRated = await _productService.GetHighestRatedAsync();
        return Ok(new HomepageDTO
        {
            TopSales = topSales,
            Trending = trending,
            HighestRated = highestRated
        });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProductDetailsDto>> GetById(int id)
    {
        var product = await _productService.GetProductDetailsAsync(id);
        return Ok(product);
    }

    [HttpGet]
    public async Task<ActionResult<PagedProductResponseDto>> GetFiltered([FromQuery] ProductFilterDto filter)
    {
        var products = await _productService.GetFilteredProductsAsync(filter);
        return Ok(products);
    }
    
    [HttpGet("admin/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ProductUpdateResponseDto>> GetAdminById(int id)
    {
        try
        {
            var product = await _productService.GetProductAdminAsync(id);
            return Ok(product);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PagedResponseDto<ProductDetailsDto>>> GetAdmin([FromQuery] AdminFilterDto filter)
    {
        try
        {
            var products = await _productService.GetProductsAdminAsync(filter);
            return Ok(products);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("list")]
    public async Task<ActionResult<List<ProductResponseDTO>>> GetByIds([FromBody] List<int> ids)
    {
        if (ids == null || !ids.Any())
            return Ok(new List<ProductResponseDTO>());
        try
        {
            return Ok(await _productService.GetProductsByIdsAsync(ids));
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(ProductCreateDTO dto)
    {
        try
        {
            await _productService.CreateProductAsync(dto);
            return Created();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, ProductUpdateDto dto)
    {
        try
        {
            await _productService.UpdateProductAsync(id, dto);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/stock")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStock(int id, UpdateStockDto dto)
    {
        try
        {
            await _productService.UpdateStockAsync(id, dto);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
    [HttpPatch("{id}/discount")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateDiscount(int id, UpdateDiscountDto dto)
    {
        try
        {
            await _productService.UpdateDiscountAsync(id, dto);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("{id}/restore")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Restore(int id)
    {
        try
        {
            await _productService.RestoreProductAsync(id);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _productService.SoftDeleteProductAsync(id);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}