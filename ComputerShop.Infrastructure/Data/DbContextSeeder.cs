using ComputerShop.Core.Models;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Data;

public class DbContextSeeder
{
    public static void Seed(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>().HasData(GetCategoriesData());
        modelBuilder.Entity<Product>().HasData(GetProductsData());
        modelBuilder.Entity<SpecificationKey>().HasData(GetSpecificationKeyData());
        modelBuilder.Entity<ProductSpecification>().HasData(GetProductSpecificationData());
    }

    static IEnumerable<Category> GetCategoriesData()
    {
        return new List<Category>
        {
            new Category { Id = 1, Name = "Комплектуючі до ПК", CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 2, Name = "Відеокарти", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 3, Name = "Процесори", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 4, Name = "Материнські плати", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 5, Name = "SSD", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 6, Name = "HDD", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 7, Name = "Оперативна пам'ять", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  },
            new Category { Id = 8, Name = "Блоки живлення", ParentCategoryId = 1, CreatedAt = new DateTime(2026, 1, 1)  }
        };
    }
    static IEnumerable<Product> GetProductsData()
    {
        return new List<Product>
        {
            new Product { 
                Id = 1, Name = "Gigabyte RTX 3050 8GB WindForce OC", 
                Price = 12639, Stock = 15, 
                CategoryId = 2, CreatedAt = new DateTime(2026, 3, 1) 
            },
            new Product { 
                Id = 2, Name = "Відеокарта Gigabyte RTX 5060 Ti 16GB AORUS AI BOX (GV-N506TIXEB-16GD) (GDDR7, 128 bit, PCI-E v5.0 x8)", 
                Price = 37999, OldPrice = 39999, Stock = 5, 
                CategoryId = 2, CreatedAt = new DateTime(2026, 3, 1) 
            }
        };
    }
    static IEnumerable<SpecificationKey> GetSpecificationKeyData()
    {
        return new List<SpecificationKey>
        {
            new SpecificationKey { Id = 1, Name = "Обсяг пам'яті", CategoryId = 2, CreatedAt = new DateTime(2026, 2, 1) },
            new SpecificationKey { Id = 2, Name = "Графічний чип", CategoryId = 2, CreatedAt = new DateTime(2026, 2, 1) },
            new SpecificationKey { Id = 3, Name = "Кількість ядер", CategoryId = 3, CreatedAt = new DateTime(2026, 2, 1) }
        };
    }
    static IEnumerable<ProductSpecification> GetProductSpecificationData()
    {
        return new List<ProductSpecification>
        {
            new ProductSpecification
                { Id = 1, SpecificationKeyId = 1, ProductId = 1, Value = "8GB", CreatedAt = new DateTime(2026, 3, 1) },
            new ProductSpecification
                { Id = 2, SpecificationKeyId = 1, ProductId = 2, Value = "16GB", CreatedAt = new DateTime(2026, 3, 1) }
        };
    }
}