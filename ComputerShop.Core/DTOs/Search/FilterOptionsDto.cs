namespace ComputerShop.Core.DTOs.Search;

public class FilterOptionsDto
{
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
    public List<CategorySimpleDTO>? SubCategories { get; set; } = new(); // Для створення посилання, типу я вибрав комплектуючі для пк, і підкатегорія відеокарта, клікаю на неї і в мене пошук в цій категорії
    public Dictionary<string, List<string>> Specifications { get; set; } = new();
}