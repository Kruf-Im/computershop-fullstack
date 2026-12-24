using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class ReviewAdminFilterDTO
{
    public string? OrderBy { get; set; }
    public bool? IsApproved { get; set; }
    [Range(1, int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1, 64)] public int PageSize { get; set; } = 10;
}