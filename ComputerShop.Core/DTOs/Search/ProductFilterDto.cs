using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ProductFilterDto
{
    public string? Search { get; set; }
    public int? CategoryId { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public Dictionary<string, List<string>>? Specifications { get; set; }
    public string? SortBy { get; set; }

    [Range(1, int.MaxValue)] public int PageNumber { get; set; } = 1;
    [Range(1, 64)] public int PageSize { get; set; } = 20;
}