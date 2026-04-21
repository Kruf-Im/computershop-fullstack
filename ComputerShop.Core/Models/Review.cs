using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.Models;

public class Review : BaseModel
{
    public string Message { get; set; } = string.Empty;
    [Range(1,5)]
    public int Rating { get; set; }
    public bool IsApproved { get; set; } = false;
    
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int UserId { get; set; }
    public User User { get; set; } = null!;
}