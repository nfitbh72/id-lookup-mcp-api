# ID Lookup API

A lightweight ASP.NET Core 9 Web API that looks up identity information for a given member ID from a SQL Server database.

- Framework: .NET 9 (`net9.0`)
- Project: `IdLookupApi`
- Primary endpoint: `GET /api/v1/id-lookup?member_id={int}`

## Features
- **ID Lookup**: Queries the `CognitoMember` table for `CognitoId` and optional `PersonId` by `MemberId`.
- **OpenAPI spec in Development**: Serves an OpenAPI document when `ASPNETCORE_ENVIRONMENT=Development`.
- **Environment-based HTTPS**: HTTPS redirection is enabled only outside Development.

## Project Structure
```
IdLookupApi/
├── Controllers/
│   └── IdLookupController.cs
├── Models/
│   └── IdLookupResponse.cs
├── Program.cs
├── IdLookupApi.csproj
└── appsettings.json
```

Key files:
- `Program.cs`: Configures services, OpenAPI in Development, and maps controllers.
- `Controllers/IdLookupController.cs`: Implements `GET /api/v1/id-lookup`.
- `Models/IdLookupResponse.cs`: Response schema (`CognitoId`, `PersonId`).
- `appsettings.json`: Logging, Kestrel endpoints, and connection strings.
- `IdLookupApi.csproj`: Targets `net9.0` and references `Microsoft.AspNetCore.OpenApi` and `Microsoft.Data.SqlClient`.

## Prerequisites
- .NET SDK 9.x: https://dotnet.microsoft.com/download
- Access to a SQL Server instance with the expected schema.

### Expected Database Schema
The endpoint runs the following query (see `Controllers/IdLookupController.cs`):
```sql
SELECT CognitoId, PersonId
FROM CognitoMember
WHERE MemberId = @MemberId AND CognitoId IS NOT NULL;
```
Required columns in `CognitoMember`:
- `MemberId` (int, key/indexed recommended)
- `CognitoId` (nvarchar, not null for matched rows)
- `PersonId` (int, nullable)

## Configuration
The API uses the connection string named `DefaultConnection`.

You can configure it via any standard ASP.NET configuration source:
- `appsettings.json` / `appsettings.{Environment}.json`
- Environment variables
- Secret manager (for local development)

Important: Do not commit real credentials. Keep `ConnectionStrings` out of `appsettings.json` and use the methods below instead.

### Recommended: .NET user-secrets (local development)
Run these from the `IdLookupApi/` project directory (where `IdLookupApi.csproj` lives):

```bash
# Initialize user-secrets for this project (one-time)
dotnet user-secrets init

# Set the DefaultConnection string
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=<server>;Database=<db>;TrustServerCertificate=true;User Id=<user>;Password=<password>;"

# Verify (optional)
dotnet user-secrets list
```

Notes:
- User-secrets are stored outside the repository and not committed to source control.
- The key path uses colons: `ConnectionStrings:DefaultConnection`.

### Alternative: environment variables
You can also supply the connection string via environment variables (double underscores map to colons):

```bash
export ConnectionStrings__DefaultConnection="Server=<server>;Database=<db>;TrustServerCertificate=true;User Id=<user>;Password=<password>;"
dotnet run
```

## Running the API
From the `IdLookupApi/` directory:
```bash
# Restore dependencies
dotnet restore

# Build
dotnet build

# Run (defaults to Kestrel ports specified in appsettings.json)
dotnet run
```
Default Kestrel endpoints (see `appsettings.json`):
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`

In Development, the OpenAPI document is available at:
- `GET /openapi/v1.json` (e.g., `http://localhost:5000/openapi/v1.json`)

## Running with Docker

You can containerize and run the API using Docker. The container listens on port `8080` by default (configured via `ASPNETCORE_URLS`).

### Build the image

From the `IdLookupApi/` directory:

```bash
docker build -t id-lookup-api:latest .
```

### Run the container

Provide the connection string as an environment variable. Example (connecting to an external SQL Server):

```bash
export ConnectionStrings__DefaultConnection="Server=<server>;Database=<db>;User ID=<user>;Password=<password>;TrustServerCertificate=True;Encrypt=True;"

docker run --rm -p 8080:8080 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  -e ConnectionStrings__DefaultConnection="$ConnectionStrings__DefaultConnection" \
  id-lookup-api:latest
```

Once running:
- API base URL: `http://localhost:8080`
- OpenAPI JSON (Development): `http://localhost:8080/openapi/v1.json`

### Run with Docker Compose (API + SQL Server)

This repo includes a `docker-compose.yml` that spins up the API and a SQL Server 2022 instance.

```bash
docker compose up --build
```

Details:
- The API service is exposed at `http://localhost:8080`.
- The database service (`db`) is exposed at `localhost:1433` for external tools.
- The API waits for the database healthcheck before starting (`depends_on.condition: service_healthy`).
- The connection string used by the API is set in `docker-compose.yml` via the `ConnectionStrings__DefaultConnection` environment variable and targets the `db` host.

To tear down:

```bash
docker compose down
```

To persist SQL Server data across restarts, a named volume `mssql-data` is configured in the compose file.

## MCP Server: id-lookup-mcp

This repo includes a minimal [Model Context Protocol](https://modelcontextprotocol.io/) server that exposes the `id_lookup` tool backed by this API.

Location: `mcp/id-lookup-mcp/`

### Run (zero-dependencies)

The MCP server is implemented with zero external dependencies. You only need Node.js (v18+).

```bash
cd mcp/id-lookup-mcp

# Optionally point to the API base URL (defaults to http://localhost:5000)
export API_BASE_URL="http://localhost:8080" # if running API in Docker

node server.js
```

The server communicates over stdio and defines one tool:
- `id_lookup` — input: `{ member_id: number, api_base_url?: string }` returns JSON `{ cognitoId: string, personId?: number | null }`.

### Example MCP client config (generic)

Configure your MCP-compatible client to launch the server via stdio. Example JSON snippet:

```json
{
  "mcpServers": {
    "id-lookup-mcp": {
      "command": "node",
      "args": ["server.js"],
      "cwd": "./mcp/id-lookup-mcp",
      "env": {
        "API_BASE_URL": "http://localhost:8080"
      }
    }
  }
}
```

Once configured, you can invoke the `id_lookup` tool with an input like:

```json
{ "member_id": 123 }
```

### Example MCP client catalog (YAML)

Some MCP clients use a YAML-based catalog/config. Here is an equivalent configuration using stdio:

```yaml
mcpServers:
  id-lookup-mcp:
    command: node
    args:
      - server.js
    cwd: ./mcp/id-lookup-mcp
    env:
      API_BASE_URL: http://localhost:8080

# Optional: if your client supports declaring tools explicitly
tools:
  - name: id_lookup
    server: id-lookup-mcp
```

## API Usage
### GET /api/v1/id-lookup
Looks up identity details for a given member.

Query parameters:
- `member_id` (int, required, must be positive)

Responses:
- `200 OK` — JSON body
- `400 Bad Request` — validation error
- `404 Not Found` — no matching row
- `500` — database or internal error

Example request:
```
GET http://localhost:5000/api/v1/id-lookup?member_id=123
```

Example `200 OK` response:
```json
{
  "cognitoId": "ap-southeast-2:01234567-89ab-cdef-0123-456789abcdef",
  "personId": 98765
}
```
Notes:
- `personId` can be `null` when not present; `cognitoId` is always returned for matches.

## Error Handling
The controller returns descriptive errors:
- `400` when `member_id <= 0`.
- `404` when no record is found for the given `member_id`.
- `500` with details when a `SqlException` or general exception occurs.

## Development Tips
- Ensure the `DefaultConnection` is reachable from your machine/network.
- If running in Development, you can inspect the OpenAPI JSON to generate clients or verify the contract.
- Consider adding Swagger UI if you want an interactive docs page.

## Scripts
For convenience, you can use the helper scripts:

```bash
chmod +x scripts/setup-user-secrets.sh
scripts/setup-user-secrets.sh
```

The script above prompts for server, database, username, and password, then sets `ConnectionStrings:DefaultConnection` using `dotnet user-secrets`.

To run the Docker image with an environment-provided connection string, you can use `scripts/run_docker.sh`. It expects a `SHOPGO` environment variable containing the full connection string (this will be passed into the container as `ConnectionStrings__DefaultConnection`):

```bash
export SHOPGO="Server=<server>;Database=<db>;User ID=<user>;Password=<password>;TrustServerCertificate=True;Encrypt=True;"

chmod +x scripts/run_docker.sh
scripts/run_docker.sh
```

Note: If you prefer, you can bypass the script and use the `docker run` command shown in the Docker section with `ConnectionStrings__DefaultConnection` directly.

## Dependencies
From `IdLookupApi.csproj`:
- `Microsoft.AspNetCore.OpenApi` (9.0.x)
- `Microsoft.Data.SqlClient` (6.1.x)

## License
Add a license for this repository if needed.
