using System.Data;
using IdLookupApi.Models;
using Microsoft.Data.SqlClient;

namespace IdLookupApi.Services;

public class IdLookupService : IIdLookupService
{
    private readonly IConfiguration _configuration;

    public IdLookupService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task<IdLookupResponse?> GetByMemberIdAsync(int memberId, CancellationToken cancellationToken = default)
    {
        var connectionString = _configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured");
        }

        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);

        await using var command = new SqlCommand(
            "SELECT MemberId, PersonId, CognitoId FROM CognitoMember WHERE MemberId = @MemberId",
            connection
        );
        command.Parameters.Add(new SqlParameter("@MemberId", SqlDbType.Int) { Value = memberId });

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        if (await reader.ReadAsync(cancellationToken))
        {
            return new IdLookupResponse
            {
                MemberId = reader.GetInt32(0),
                PersonId = await reader.IsDBNullAsync(1, cancellationToken) ? null : reader.GetInt32(1),
                CognitoId = await reader.IsDBNullAsync(2, cancellationToken) ? null : reader.GetString(2)
            };
        }

        return null;
    }

    public async Task<IdLookupResponse?> GetByPersonIdAsync(int personId, CancellationToken cancellationToken = default)
    {
        var connectionString = _configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured");
        }

        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);

        await using var command = new SqlCommand(
            "SELECT MemberId, PersonId, CognitoId FROM CognitoMember WHERE PersonId = @PersonId",
            connection
        );
        command.Parameters.Add(new SqlParameter("@PersonId", SqlDbType.Int) { Value = personId });

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        if (await reader.ReadAsync(cancellationToken))
        {
            return new IdLookupResponse
            {
                MemberId = reader.GetInt32(0),
                PersonId = await reader.IsDBNullAsync(1, cancellationToken) ? null : reader.GetInt32(1),
                CognitoId = await reader.IsDBNullAsync(2, cancellationToken) ? null : reader.GetString(2)
            };
        }

        return null;
    }

    public async Task<IdLookupResponse?> GetByCognitoIdAsync(string cognitoId, CancellationToken cancellationToken = default)
    {
        var connectionString = _configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured");
        }

        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);

        await using var command = new SqlCommand(
            "SELECT MemberId, PersonId, CognitoId FROM CognitoMember WHERE CognitoId = @CognitoId",
            connection
        );
        command.Parameters.Add(new SqlParameter("@CognitoId", SqlDbType.NVarChar, 256) { Value = cognitoId });

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        if (await reader.ReadAsync(cancellationToken))
        {
            return new IdLookupResponse
            {
                MemberId = reader.GetInt32(0),
                PersonId = await reader.IsDBNullAsync(1, cancellationToken) ? null : reader.GetInt32(1),
                CognitoId = await reader.IsDBNullAsync(2, cancellationToken) ? null : reader.GetString(2)
            };
        }

        return null;
    }
}

