namespace ComputerShop.Core.DTOs;

public class ReviewAdminFilterDTO
{
    public string? OrderBy { get; set; }
    public bool? IsApproved { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}