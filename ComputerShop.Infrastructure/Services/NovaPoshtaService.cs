using System.Net.Http.Json;
using System.Text.Json;
using ComputerShop.Core.Interfaces;
using Microsoft.Extensions.Configuration;

namespace ComputerShop.Infrastructure.Services;

public class NovaPoshtaService : INovaPoshtaService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey; 
    public NovaPoshtaService(HttpClient httpClient, IConfiguration cfg)
    {
        _httpClient = httpClient;
        _apiKey = cfg["NovaPoshta:ApiKey"];
    }
    public async Task<object> GetCitiesAsync(string searchQuery)
    {
        if (string.IsNullOrWhiteSpace(searchQuery) )
        {
            return new { success = true, data = new List<object>() };
        }
        var requestBody = new
        {
            apiKey = _apiKey,
            modelName = "Address",
            calledMethod = "getCities",
            methodProperties = new
            {
                FindByString = searchQuery,
                Limit = "20",
                Page = "1"
            }
        };
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = null 
        };

        var response = await _httpClient.PostAsJsonAsync("", requestBody, options);
        return await response.Content.ReadFromJsonAsync<object>();
    }

    public async Task<object> GetWarehousesAsync(string city, string searchQuery)
    {
        var requestBody = new
        {
            apiKey = _apiKey,
            modelName = "Address",
            calledMethod = "getWarehouses",
            methodProperties = new
            {
                CityRef = city,
                FindByString = searchQuery,
                Limit = "20",
                Page = "1"
            }
        };
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = null 
        };
        var response = await _httpClient.PostAsJsonAsync("", requestBody, options);
        return await response.Content.ReadFromJsonAsync<object>();
    }

    public async Task<object> GetStreetsAsync(string city, string searchQuery)
    {
        var requestBody = new
        {
            apiKey = _apiKey,
            modelName = "Address",
            calledMethod = "getStreet",
            methodProperties = new
            {
                CityRef = city,
                FindByString = searchQuery,
                Limit = "20",
                Page = "1"
            }
        };
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = null
        };
        var response = await _httpClient.PostAsJsonAsync("", requestBody, options);
        return await response.Content.ReadFromJsonAsync<object>();
    }
}