namespace IdLookupApi.Models;

public class IdLookupResponse
{
    // Always return all three keys; allow nulls where unknown
    [System.Text.Json.Serialization.JsonPropertyName("member_id")]
    public int MemberId { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("person_id")]
    public int? PersonId { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("cognito_id")]
    public string? CognitoId { get; set; }
}