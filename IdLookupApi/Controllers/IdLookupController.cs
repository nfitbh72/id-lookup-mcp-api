using Microsoft.AspNetCore.Mvc;
using IdLookupApi.Models;
using IdLookupApi.Services;

namespace IdLookupApi.Controllers;

[ApiController]
[Route("api/v1/member")]
public class IdLookupController : ControllerBase
{
    private readonly IIdLookupService _idLookupService;

    public IdLookupController(IIdLookupService idLookupService)
    {
        _idLookupService = idLookupService;
    }

    [HttpGet("member_id/{member_id:int}")]
    public async Task<ActionResult<IdLookupResponse>> GetByMemberId([FromRoute] int member_id)
    {
        if (member_id <= 0)
        {
            return BadRequest("member_id must be a positive integer");
        }

        try
        {
            var result = await _idLookupService.GetByMemberIdAsync(member_id, HttpContext.RequestAborted);
            if (result is null)
            {
                return NotFound($"No record found for member_id: {member_id}");
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            // In production, prefer a consistent problem details response and centralized exception handling
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpGet("person_id/{person_id:int}")]
    public async Task<ActionResult<IdLookupResponse>> GetByPersonId([FromRoute] int person_id)
    {
        if (person_id <= 0)
        {
            return BadRequest("person_id must be a positive integer");
        }

        try
        {
            var result = await _idLookupService.GetByPersonIdAsync(person_id, HttpContext.RequestAborted);
            if (result is null)
            {
                return NotFound($"No record found for person_id: {person_id}");
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpGet("cognito_id/{cognito_id}")]
    public async Task<ActionResult<IdLookupResponse>> GetByCognitoId([FromRoute] string cognito_id)
    {
        if (string.IsNullOrWhiteSpace(cognito_id))
        {
            return BadRequest("cognito_id must be provided");
        }

        try
        {
            var result = await _idLookupService.GetByCognitoIdAsync(cognito_id, HttpContext.RequestAborted);
            if (result is null)
            {
                return NotFound($"No record found for cognito_id: {cognito_id}");
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }
}