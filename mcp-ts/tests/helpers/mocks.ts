/**
 * Mock factories and test utilities
 */

import { jest } from '@jest/globals';
import { ServerConfig, HealthCheckResponse, MemberLookupResponse } from "../../src/types/index.js";
import { Tool } from "@modelcontextprotocol/sdk/types.js";

/**
 * Create a mock server configuration
 */
export function createMockConfig(overrides?: Partial<ServerConfig>): ServerConfig {
  return {
    name: "test-server",
    version: "1.0.0",
    apiBaseUrl: "http://localhost:8080",
    ...overrides,
  };
}

/**
 * Create a mock health check response
 */
export function createMockHealthResponse(
  overrides?: Partial<HealthCheckResponse>
): HealthCheckResponse {
  return {
    status: "Healthy",
    ...overrides,
  };
}

/**
 * Create a mock member lookup response
 */
export function createMockMemberResponse(
  overrides?: Partial<MemberLookupResponse>
): MemberLookupResponse {
  return {
    memberId: 12345,
    personId: 67890,
    cognitoId: "test-cognito-id",
    ...overrides,
  };
}

/**
 * Create a mock tool definition
 */
export function createMockTool(overrides?: Partial<Tool>): Tool {
  return {
    name: "test_tool",
    description: "A test tool",
    inputSchema: {
      type: "object",
      properties: {},
    },
    ...overrides,
  };
}

/**
 * Create a mock axios response
 */
export function createMockAxiosResponse<T>(data: T, status = 200) {
  return {
    data,
    status,
    statusText: "OK",
    headers: {},
    config: {} as any,
  };
}

/**
 * Create a mock axios error
 */
export function createMockAxiosError(message: string, statusCode?: number) {
  const error: any = new Error(message);
  error.isAxiosError = true;
  
  if (statusCode) {
    error.response = {
      status: statusCode,
      data: { message },
      headers: {},
      config: {} as any,
      statusText: "Error",
    };
  } else {
    error.request = {};
  }
  
  return error;
}

/**
 * Create a mock async handler for tools
 */
export function createMockHandler<T = any>(returnValue?: T): any {
  return jest.fn(async () => returnValue || {}) as any;
}
