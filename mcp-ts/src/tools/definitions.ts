/**
 * Tool definitions and handlers for the ID Lookup MCP server
 */

import { Tool } from "@modelcontextprotocol/sdk/types.js";
import {
  IApiClient,
  MemberIdArgs,
  PersonIdArgs,
  CognitoIdArgs,
  ToolResponse,
} from "../types/index.js";
import { createErrorResponse } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

/**
 * Health check tool definition
 */
export const HEALTH_CHECK_TOOL: Tool = {
  name: "health_db",
  description: "Checks database connectivity via /api/v1/health/db",
  inputSchema: {
    type: "object",
    properties: {},
  },
};

/**
 * Health check tool handler
 */
export function createHealthCheckHandler(apiClient: IApiClient) {
  return async (): Promise<ToolResponse> => {
    try {
      logger.info("Executing health check");
      const response = await apiClient.healthCheck();
      const isHealthy = response.status === "Healthy";

      return {
        content: [
          {
            type: "text",
            text: isHealthy ? "OK" : "UNHEALTHY",
          },
          {
            type: "text",
            text: JSON.stringify(response, null, 2),
          },
        ],
      };
    } catch (error) {
      return createErrorResponse(error, "Health check failed");
    }
  };
}

/**
 * Lookup by member_id tool definition
 */
export const LOOKUP_BY_MEMBER_ID_TOOL: Tool = {
  name: "lookup_by_member_id",
  description: "Lookup IDs by member_id",
  inputSchema: {
    type: "object",
    properties: {
      member_id: {
        type: "integer",
        description: "The member ID to lookup",
      },
    },
    required: ["member_id"],
  },
};

/**
 * Lookup by member_id tool handler
 */
export function createLookupByMemberIdHandler(apiClient: IApiClient) {
  return async (args: MemberIdArgs): Promise<ToolResponse> => {
    try {
      logger.info(`Looking up member by member_id: ${args.member_id}`);
      const response = await apiClient.getMemberByMemberId(args.member_id);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response, null, 2),
          },
        ],
      };
    } catch (error) {
      return createErrorResponse(
        error,
        `Failed to lookup member_id ${args.member_id}`
      );
    }
  };
}

/**
 * Lookup by person_id tool definition
 */
export const LOOKUP_BY_PERSON_ID_TOOL: Tool = {
  name: "lookup_by_person_id",
  description: "Lookup IDs by person_id",
  inputSchema: {
    type: "object",
    properties: {
      person_id: {
        type: "integer",
        description: "The person ID to lookup",
      },
    },
    required: ["person_id"],
  },
};

/**
 * Lookup by person_id tool handler
 */
export function createLookupByPersonIdHandler(apiClient: IApiClient) {
  return async (args: PersonIdArgs): Promise<ToolResponse> => {
    try {
      logger.info(`Looking up member by person_id: ${args.person_id}`);
      const response = await apiClient.getMemberByPersonId(args.person_id);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response, null, 2),
          },
        ],
      };
    } catch (error) {
      return createErrorResponse(
        error,
        `Failed to lookup person_id ${args.person_id}`
      );
    }
  };
}

/**
 * Lookup by cognito_id tool definition
 */
export const LOOKUP_BY_COGNITO_ID_TOOL: Tool = {
  name: "lookup_by_cognito_id",
  description: "Lookup IDs by cognito_id",
  inputSchema: {
    type: "object",
    properties: {
      cognito_id: {
        type: "string",
        description: "The Cognito ID to lookup",
      },
    },
    required: ["cognito_id"],
  },
};

/**
 * Lookup by cognito_id tool handler
 */
export function createLookupByCognitoIdHandler(apiClient: IApiClient) {
  return async (args: CognitoIdArgs): Promise<ToolResponse> => {
    try {
      logger.info(`Looking up member by cognito_id: ${args.cognito_id}`);
      const response = await apiClient.getMemberByCognitoId(args.cognito_id);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response, null, 2),
          },
        ],
      };
    } catch (error) {
      return createErrorResponse(
        error,
        `Failed to lookup cognito_id ${args.cognito_id}`
      );
    }
  };
}
