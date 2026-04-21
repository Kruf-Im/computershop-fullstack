using ComputerShop.Core.Models;

namespace ComputerShop.Core.DTOs;

public class CartResponseDTO
{
    public List<CartItemResponseDTO> Items { get; set; } = null!;
    public decimal TotalSum { get; set; }
}