# syntax=docker/dockerfile:1

# ------------------------
# Build stage
# ------------------------
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# copy csproj and restore as distinct layers
COPY IdLookupApi.csproj ./
RUN dotnet restore "IdLookupApi.csproj"

# copy everything else and build
COPY . .
RUN dotnet publish "IdLookupApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ------------------------
# Runtime stage
# ------------------------
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app

# Non-root user for better security (optional)
# Note: ASP.NET base image already defines ASPNET_UID/GID, but we'll ensure we run as non-root
RUN adduser --disabled-password --gecos "" appuser \
    && chown -R appuser:appuser /app
USER appuser

# Copy published output
COPY --from=build /app/publish .

# Expose default ASP.NET port
EXPOSE 8080

# Configure Kestrel to listen on port 8080
ENV ASPNETCORE_URLS=http://+:8080

# Example environment variable for connection string (can be overridden at runtime)
# ENV ConnectionStrings__DefaultConnection="Server=localhost;Database=IdLookupDb;User ID=sa;Password=Your_password123;TrustServerCertificate=True;"

ENTRYPOINT ["dotnet", "IdLookupApi.dll"]
