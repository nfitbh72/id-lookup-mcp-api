cd IdLookupApi
docker build -t id-lookup-api:latest -f ./Dockerfile .
docker run --rm -p 8080:8080 \
-e ASPNETCORE_ENVIRONMENT=Development \
-e ConnectionStrings__DefaultConnection="$SHOPGO" \
id-lookup-api:latest
