using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs.Search;

public class AdminFilterDto
{
    public string? Search { get; set; }
    public string? Status { get; set; }
    [Range(1, int.MaxValue)] public int PageNumber { get; set; } = 1;
    [Range(1, 64)] public int PageSize { get; set; } = 20;
}