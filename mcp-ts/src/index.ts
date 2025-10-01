/**
 * ID Lookup MCP Server
 * 
 * A Model Context Protocol (MCP) server that provides tools for looking up
 * member information via the ID Lookup API.
 * 
 * @module
 */

import { getConfig, validateConfig } from "./config/index.js";
import { IdLookupApiClient } from "./api/client.js";
import { ToolRegistry } from "./tools/registry.js";
import {
  HEALTH_CHECK_TOOL,
  LOOKUP_BY_MEMBER_ID_TOOL,
  LOOKUP_BY_PERSON_ID_TOOL,
  LOOKUP_BY_COGNITO_ID_TOOL,
  createHealthCheckHandler,
  createLookupByMemberIdHandler,
  createLookupByPersonIdHandler,
  createLookupByCognitoIdHandler,
} from "./tools/definitions.js";
import { McpServer } from "./server/index.js";
import { logger } from "./utils/logger.js";
import { ConfigurationError } from "./utils/errors.js";

/**
 * Initialize and register all tools
 */
function initializeTools(apiClient: IdLookupApiClient): ToolRegistry {
  const registry = new ToolRegistry();

  // Register health check tool
  registry.register(HEALTH_CHECK_TOOL, createHealthCheckHandler(apiClient));

  // Register lookup tools
  registry.register(
    LOOKUP_BY_MEMBER_ID_TOOL,
    createLookupByMemberIdHandler(apiClient)
  );
  registry.register(
    LOOKUP_BY_PERSON_ID_TOOL,
    createLookupByPersonIdHandler(apiClient)
  );
  registry.register(
    LOOKUP_BY_COGNITO_ID_TOOL,
    createLookupByCognitoIdHandler(apiClient)
  );

  logger.info(`Initialized ${registry.size} tools`);
  return registry;
}

/**
 * Setup global error handlers
 */
function setupErrorHandlers(server: McpServer): void {
  process.on("uncaughtException", (err) => {
    logger.error("Uncaught exception", err);
    process.exit(1);
  });

  process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled rejection", reason as Error);
    process.exit(1);
  });

  process.on("SIGTERM", async () => {
    logger.info("Received SIGTERM. Shutting down gracefully...");
    try {
      await server.stop();
      process.exit(0);
    } catch (error) {
      logger.error("Error during shutdown", error);
      process.exit(1);
    }
  });

  process.on("SIGINT", async () => {
    logger.info("Received SIGINT. Shutting down gracefully...");
    try {
      await server.stop();
      process.exit(0);
    } catch (error) {
      logger.error("Error during shutdown", error);
      process.exit(1);
    }
  });
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  try {
    // Load and validate configuration
    const config = getConfig();
    validateConfig(config);

    // Initialize API client
    const apiClient = new IdLookupApiClient(config);

    // Initialize tools
    const toolRegistry = initializeTools(apiClient);

    // Create and start MCP server
    const mcpServer = new McpServer(config, toolRegistry);

    // Setup error handlers
    setupErrorHandlers(mcpServer);

    // Start the server
    await mcpServer.start();
  } catch (error) {
    if (error instanceof ConfigurationError) {
      logger.error("Configuration error", error);
    } else {
      logger.error("Failed to start server", error);
    }
    process.exit(1);
  }
}

// Start the application
main();
