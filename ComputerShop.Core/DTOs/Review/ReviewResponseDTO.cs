namespace ComputerShop.Core.DTOs;

public class ReviewResponseDTO
{
    public int Id { get; set; }
    public string Message { get; set; } = null!;
    public int Rating { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = null!;
    public bool IsApproved { get; set; }
    public DateTime CreatedAt { get; set; }
}