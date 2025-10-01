using IdLookupApi.Models;

namespace IdLookupApi.Services;

public interface IIdLookupService
{
    Task<IdLookupResponse?> GetByMemberIdAsync(int memberId, CancellationToken cancellationToken = default);
    Task<IdLookupResponse?> GetByPersonIdAsync(int personId, CancellationToken cancellationToken = default);
    Task<IdLookupResponse?> GetByCognitoIdAsync(string cognitoId, CancellationToken cancellationToken = default);
}
