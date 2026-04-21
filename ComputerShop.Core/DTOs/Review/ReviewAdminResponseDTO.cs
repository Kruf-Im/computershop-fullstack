namespace ComputerShop.Core.DTOs;

public class ReviewAdminResponseDTO
{
    public int Id { get; set; }
    public string Message { get; set; } = null!;
    public int Rating { get; set; }
    public bool IsApproved { get; set; }
    public string UserName { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
    
    public int ProductId { get; set; }
    public string ProductName { get; set; } = null!;
}