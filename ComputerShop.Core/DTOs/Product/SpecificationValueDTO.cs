using System.ComponentModel.DataAnnotations;

namespace ComputerShop.Core.DTOs;

public class SpecificationValueDTO
{
    [Required]
    public int SpecificationKeyId { get; set; }
    [Required]
    public string Value { get; set; } = null!;
}