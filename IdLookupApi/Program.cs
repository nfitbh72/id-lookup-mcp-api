var builder = WebApplication.CreateBuilder(args);

// Add user secrets for development environment
if (builder.Environment.IsDevelopment())
{
    builder.Configuration.AddUserSecrets<Program>();
}

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<IdLookupApi.Services.IIdLookupService, IdLookupApi.Services.IdLookupService>();
builder.Services.AddScoped<IdLookupApi.Services.IDatabaseHealthService, IdLookupApi.Services.DatabaseHealthService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.MapControllers();

app.Run();
