/**
 * Type definitions for the ID Lookup MCP Server
 */

import { Tool } from "@modelcontextprotocol/sdk/types.js";

/**
 * Tool handler function signature
 */
export type ToolHandler<TArgs = any, TResult = any> = (
  args: TArgs
) => Promise<TResult>;

/**
 * Tool definition with handler
 */
export interface ToolDefinition<TArgs = any, TResult = any> {
  def: Tool;
  handler: ToolHandler<TArgs, TResult>;
}

/**
 * MCP tool response content item
 */
export interface ToolResponseContent {
  type: "text" | "image" | "resource";
  text?: string;
  data?: string;
  mimeType?: string;
}

/**
 * MCP tool response
 */
export interface ToolResponse {
  content: ToolResponseContent[];
  isError?: boolean;
}

/**
 * ID Lookup API response for member lookup
 */
export interface MemberLookupResponse {
  memberId?: number;
  personId?: number;
  cognitoId?: string;
  [key: string]: any;
}

/**
 * Health check response from API
 */
export interface HealthCheckResponse {
  status: string;
  [key: string]: any;
}

/**
 * Server configuration
 */
export interface ServerConfig {
  name: string;
  version: string;
  apiBaseUrl: string;
}

/**
 * Tool input arguments
 */
export interface MemberIdArgs {
  member_id: number;
}

export interface PersonIdArgs {
  person_id: number;
}

export interface CognitoIdArgs {
  cognito_id: string;
}

/**
 * API client interface
 */
export interface IApiClient {
  healthCheck(): Promise<HealthCheckResponse>;
  getMemberByMemberId(memberId: number): Promise<MemberLookupResponse>;
  getMemberByPersonId(personId: number): Promise<MemberLookupResponse>;
  getMemberByCognitoId(cognitoId: string): Promise<MemberLookupResponse>;
}
