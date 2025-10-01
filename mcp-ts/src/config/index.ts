/**
 * Configuration management for the MCP server
 */

import { ServerConfig } from "../types/index.js";

/**
 * Default configuration values
 */
const DEFAULT_CONFIG = {
  name: "id-lookup-mcp-server",
  version: "1.0.0",
  apiBaseUrl: "http://localhost:8080",
} as const;

/**
 * Get server configuration from environment variables with fallbacks
 */
export function getConfig(): ServerConfig {
  return {
    name: process.env.MCP_SERVER_NAME || DEFAULT_CONFIG.name,
    version: process.env.MCP_SERVER_VERSION || DEFAULT_CONFIG.version,
    apiBaseUrl: process.env.ID_LOOKUP_API_URL || DEFAULT_CONFIG.apiBaseUrl,
  };
}

/**
 * Validate configuration
 */
export function validateConfig(config: ServerConfig): void {
  if (!config.name || config.name.trim().length === 0) {
    throw new Error("Server name cannot be empty");
  }

  if (!config.version || config.version.trim().length === 0) {
    throw new Error("Server version cannot be empty");
  }

  if (!config.apiBaseUrl || config.apiBaseUrl.trim().length === 0) {
    throw new Error("API base URL cannot be empty");
  }

  // Validate URL format
  try {
    new URL(config.apiBaseUrl);
  } catch (error) {
    throw new Error(`Invalid API base URL: ${config.apiBaseUrl}`);
  }
}
