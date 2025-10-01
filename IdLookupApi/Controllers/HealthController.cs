using Microsoft.AspNetCore.Mvc;
using IdLookupApi.Services;

namespace IdLookupApi.Controllers;

[ApiController]
[Route("api/v1")] // Keep consistent with other controllers
public class HealthController : ControllerBase
{
    private readonly IDatabaseHealthService _healthService;

    public HealthController(IDatabaseHealthService healthService)
    {
        _healthService = healthService;
    }

    /// <summary>
    /// Database connectivity health check. Attempts to open a connection and run SELECT 1.
    /// Returns 200 OK on success; 500 on failure with error details.
    /// </summary>
    [HttpGet("health/db")]
    public async Task<IActionResult> GetDatabaseHealth()
    {
        return await _healthService.CheckAsync(HttpContext.RequestAborted);
    }
}
