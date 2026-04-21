namespace ComputerShop.Core.DTOs;

public class PagedResponseDto<T> where T : class
{
    public List<T> Items { get; set; } = new();
    public int TotalPages { get; set; }
    public int TotalCount { get; set; }
    public int CurrentPage { get; set; }
}