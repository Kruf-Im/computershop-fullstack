using ComputerShop.Core.Models;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ComputerShop.Infrastructure.Data;

public class ComputerShopDb : DbContext
{
    public ComputerShopDb(DbContextOptions<ComputerShopDb> options) : base(options)
    {
        var connection = (SqliteConnection)Database.GetDbConnection();
        connection.CreateFunction("lower", (string x) => x?.ToLower());
    }
    
    public DbSet<Product> Products { get; set; }
    public DbSet<ProductImage> ProductImages { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderProduct> OrderProducts { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<WishlistItem> WishlistItems { get; set; }
    public DbSet<ComparisonItem> ComparisonItems { get; set; }
    public DbSet<Cart> Carts { get; set; }
    public DbSet<CartItem> CartItems { get; set; }
    public DbSet<SpecificationKey> SpecificationKeys { get; set; }
    public DbSet<ProductSpecification> ProductSpecifications { get; set; }
    public DbSet<Category> Categories { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        DbContextSeeder.Seed(modelBuilder);

        modelBuilder.Entity<Product>()
            .HasOne(p => p.MainImage)
            .WithMany()
            .HasForeignKey(p => p.MainImageId)
            .OnDelete(DeleteBehavior.SetNull);
        modelBuilder.Entity<Product>()
            .Property(p => p.Price)
            .HasConversion<double>();
        modelBuilder.Entity<Product>()
            .ToTable(t => t.HasCheckConstraint("CK_Product_Stock", "Stock >= 0"));
        modelBuilder.Entity<OrderProduct>()
            .Property(op => op.Price)
            .HasConversion<double>();
        modelBuilder.Entity<OrderProduct>()
            .HasOne(op => op.Product)
            .WithMany(p => p.OrderProducts)
            .HasForeignKey(op => op.ProductId)
            .OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<ProductImage>()
            .HasOne(pi => pi.Product)
            .WithMany(p => p.Images)
            .HasForeignKey(pi => pi.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Category>()
            .HasOne(c => c.ParentCategory)
            .WithMany(c => c.SubCategories)
            .HasForeignKey(c => c.ParentCategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();
        modelBuilder.Entity<User>()
            .HasIndex(u => u.PhoneNumber)
            .IsUnique();

        modelBuilder.Entity<Cart>()
            .HasOne(c => c.User)
            .WithOne()
            .HasForeignKey<Cart>(c => c.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<CartItem>()
            .HasIndex(ci => new { ci.CartId, ci.ProductId })
            .IsUnique();

        modelBuilder.Entity<ComparisonItem>()
            .HasIndex(ci => new { ci.UserId, ci.ProductId })
            .IsUnique();

        modelBuilder.Entity<Order>()
            .HasOne(o => o.User)
            .WithMany(u => u.Orders)
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<Order>()
            .Property(o => o.TotalPrice)
            .HasConversion<double>();
        modelBuilder.Entity<Order>()
            .HasIndex(o => o.TrackingNumber)
            .IsUnique()
            .HasFilter("[TrackingNumber] IS NOT NULL");

        modelBuilder.Entity<SpecificationKey>()
            .HasIndex(sk => new { sk.CategoryId, sk.Name })
            .IsUnique();
    }
}