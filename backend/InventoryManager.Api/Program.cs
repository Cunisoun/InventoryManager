using System.Text.Json.Serialization;
using InventoryManager.Api.Data;
using InventoryManager.Api.Middleware;
using InventoryManager.Api.Services;
using Microsoft.AspNetCore.Components.Infrastructure;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Register postgre dbContext
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found");

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));

// Register application aervices
builder.Services.AddScoped<IInventoryService, InventoryService>();

// Configure controllers and json enum serialization
builder.Services.AddControllers().AddJsonOptions
(
    options => {options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());}
);

builder.Services.AddOpenApi();

// Configure CORS for shadcn frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolcy", policy =>
    {
        policy.WithOrigins("http://localhoast:5113").AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

// Global exception middleware
app.UseMiddleware<ExceptionHandler>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("FrontendPolicy");
app.MapControllers();

// Auto apply EF core migrations and seed data on startup
using (var scope = app.Services.CreateScope())
{
    var database = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await database.Database.MigrateAsync();
    await DbSeeder.SeedAsync(database);
}

app.Run();
