namespace ComputerShop.Core.Interfaces;

public interface INovaPoshtaService
{
    Task<object> GetCitiesAsync(string searchQuery);
    Task<object> GetWarehousesAsync(string city, string searchQuery);
    Task<object> GetStreetsAsync(string city, string searchQuery);
}