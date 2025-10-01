/**
 * Custom error classes and error handling utilities
 */

import { ToolResponse } from "../types/index.js";
import { logger } from "./logger.js";

/**
 * Base error class for MCP server errors
 */
export class McpServerError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = "McpServerError";
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * API communication error
 */
export class ApiError extends McpServerError {
  constructor(
    message: string,
    public readonly statusCode?: number,
    cause?: Error
  ) {
    super(message, cause);
    this.name = "ApiError";
  }
}

/**
 * Configuration error
 */
export class ConfigurationError extends McpServerError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = "ConfigurationError";
  }
}

/**
 * Convert an error to a user-friendly message
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

/**
 * Create an error response for MCP tools
 */
export function createErrorResponse(error: unknown, context?: string): ToolResponse {
  const errorMessage = getErrorMessage(error);
  const fullMessage = context 
    ? `${context}: ${errorMessage}` 
    : errorMessage;

  logger.error(fullMessage, error);

  return {
    content: [
      {
        type: "text",
        text: `Error: ${fullMessage}`,
      },
    ],
    isError: true,
  };
}

/**
 * Safe async error handler wrapper
 */
export async function safeAsync<T>(
  fn: () => Promise<T>,
  context?: string
): Promise<T | ToolResponse> {
  try {
    return await fn();
  } catch (error) {
    return createErrorResponse(error, context);
  }
}
