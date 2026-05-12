using ComputerShop.Core.DTOs;
using ComputerShop.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ComputerShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class CategoryController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoryController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpGet]
    public async Task<ActionResult<List<CategoryNodeDto>>> GetAll()
    {
        return Ok(await _categoryService.GetCategoryTreeAsync());
    }

    [HttpGet("main")]
    public async Task<ActionResult<List<CategorySimpleDTO>>> GetMainCategories()
    {
        return Ok(await _categoryService.GetMainCategoriesAsync());
    }

    [HttpGet("{id}/subcategories")]
    public async Task<ActionResult<List<CategorySimpleDTO>>> GetSubCategories(int id)
    {
        return Ok(await _categoryService.GetSubCategoriesAsync(id));
    }

    [HttpGet("{id}/specifications")]
    public async Task<ActionResult<List<SpecificationResponseDto>>> GetSpecifications(int id)
    {
        try
        {
            return Ok(await _categoryService.GetSpecificationsAsync(id));
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    [HttpGet("{id}/specifications/values")]
    public async Task<ActionResult<List<FilterGroupResponseDTO>>> GetSpecificationsValues(int id)
    {
        return Ok(await _categoryService.GetCategoryFiltersAsync(id));
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<CategoryResponseDto>> GetById(int id)
    {
        var category = await _categoryService.GetByIdAsync(id);
        if (category == null) return NotFound();
        return Ok(category);
    }
    
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateCategory(CategoryCreateDto dto)
    {
        await _categoryService.CreateCategoryAsync(dto);
        return Created();
    }
    
    [HttpPut]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateCategory(CategoryUpdateDto dto)
    {
        await _categoryService.UpdateCategoryAsync(dto);
        return Created();
    }
    
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try 
        {
            await _categoryService.DeleteCategoryAsync(id);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}