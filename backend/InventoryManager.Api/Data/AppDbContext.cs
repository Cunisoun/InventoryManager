using InventoryManager.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace InventoryManager.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<StockMovement> StockMovements => Set<StockMovement>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Product>(entity =>
        {
           entity.HasIndex(product => product.Sku).IsUnique();
           entity.Property(product => product.UnitPrice).HasPrecision(10, 2);
           entity.Property(product => product.IsArchived).HasDefaultValue(false);

           // PostgresSQL built-in concurency token
           entity.Property<uint>("xmin")
                 .IsRowVersion();
        });

        modelBuilder.Entity<StockMovement>(entity =>
        {
            // Store enum as readable string in Postgres like "Restock" and "Sale"
            entity.Property(movement => movement.Type)
                  .HasConversion<string>();

            entity.HasOne(movement => movement.Product)
                  .WithMany(product => product.StockMovements)
                  .HasForeignKey(movement => movement.ProductId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
