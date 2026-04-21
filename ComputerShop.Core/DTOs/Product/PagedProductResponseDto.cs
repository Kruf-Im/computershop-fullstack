using ComputerShop.Core.DTOs.Search;

namespace ComputerShop.Core.DTOs;

public class PagedProductResponseDto
{
    public PagedResponseDto<ProductResponseDTO> Products { get; set; }
    public FilterOptionsDto FilterOptions { get; set; }
}