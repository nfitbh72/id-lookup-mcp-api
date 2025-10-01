using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace IdLookupApi.Services;

public class DatabaseHealthService : IDatabaseHealthService
{
    private readonly IConfiguration _configuration;

    public DatabaseHealthService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task<IActionResult> CheckAsync(CancellationToken cancellationToken = default)
    {
        var stopwatch = Stopwatch.StartNew();
        string? connectionString = _configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            return new ObjectResult(new
            {
                status = "unhealthy",
                error = "ConnectionStrings:DefaultConnection is not configured",
            }) { StatusCode = 500 };
        }

        try
        {
            await using var connection = new SqlConnection(connectionString);
            await connection.OpenAsync(cancellationToken);

            await using var cmd = new SqlCommand("SELECT 1", connection);
            var result = await cmd.ExecuteScalarAsync(cancellationToken);

            stopwatch.Stop();
            return new OkObjectResult(new
            {
                status = "healthy",
                db = new
                {
                    query = "SELECT 1",
                    result,
                },
                elapsedMs = stopwatch.ElapsedMilliseconds
            });
        }
        catch (SqlException ex)
        {
            stopwatch.Stop();
            return new ObjectResult(new
            {
                status = "unhealthy",
                error = "SQL error",
                message = ex.Message,
                elapsedMs = stopwatch.ElapsedMilliseconds
            }) { StatusCode = 500 };
        }
        catch (Exception ex)
        {
            stopwatch.Stop();
            return new ObjectResult(new
            {
                status = "unhealthy",
                error = "Unhandled error",
                message = ex.Message,
                elapsedMs = stopwatch.ElapsedMilliseconds
            }) { StatusCode = 500 };
        }
    }
}
