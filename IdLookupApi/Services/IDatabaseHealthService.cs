using Microsoft.AspNetCore.Mvc;

namespace IdLookupApi.Services;

public interface IDatabaseHealthService
{
    Task<IActionResult> CheckAsync(CancellationToken cancellationToken = default);
}
