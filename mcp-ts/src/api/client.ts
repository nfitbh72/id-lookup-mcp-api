/**
 * API client for communicating with the ID Lookup API
 */

import axios, { AxiosInstance, AxiosError } from "axios";
import {
  IApiClient,
  HealthCheckResponse,
  MemberLookupResponse,
  ServerConfig,
} from "../types/index.js";
import { ApiError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

/**
 * HTTP client for ID Lookup API
 */
export class IdLookupApiClient implements IApiClient {
  private readonly client: AxiosInstance;
  private readonly baseUrl: string;

  constructor(config: ServerConfig) {
    this.baseUrl = config.apiBaseUrl;
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": `${config.name}/${config.version}`,
      },
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error("API Request Error", error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for logging and error handling
    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        return Promise.reject(this.handleApiError(error));
      }
    );
  }

  /**
   * Handle API errors and convert to ApiError
   */
  private handleApiError(error: AxiosError): ApiError {
    if (error.response) {
      // Server responded with error status
      const statusCode = error.response.status;
      const message = `API request failed with status ${statusCode}: ${error.message}`;
      logger.error(message, error);
      return new ApiError(message, statusCode, error);
    } else if (error.request) {
      // Request made but no response received
      const message = `No response from API at ${this.baseUrl}: ${error.message}`;
      logger.error(message, error);
      return new ApiError(message, undefined, error);
    } else {
      // Error in request setup
      const message = `Failed to setup API request: ${error.message}`;
      logger.error(message, error);
      return new ApiError(message, undefined, error);
    }
  }

  /**
   * Check database health
   */
  async healthCheck(): Promise<HealthCheckResponse> {
    try {
      const response = await this.client.get<HealthCheckResponse>(
        "/api/v1/health/db"
      );
      return response.data;
    } catch (error) {
      throw error instanceof ApiError
        ? error
        : new ApiError("Health check failed", undefined, error as Error);
    }
  }

  /**
   * Get member by member ID
   */
  async getMemberByMemberId(memberId: number): Promise<MemberLookupResponse> {
    try {
      const response = await this.client.get<MemberLookupResponse>(
        `/api/v1/member/member_id/${memberId}`
      );
      return response.data;
    } catch (error) {
      throw error instanceof ApiError
        ? error
        : new ApiError(
            `Failed to get member by member_id ${memberId}`,
            undefined,
            error as Error
          );
    }
  }

  /**
   * Get member by person ID
   */
  async getMemberByPersonId(personId: number): Promise<MemberLookupResponse> {
    try {
      const response = await this.client.get<MemberLookupResponse>(
        `/api/v1/member/person_id/${personId}`
      );
      return response.data;
    } catch (error) {
      throw error instanceof ApiError
        ? error
        : new ApiError(
            `Failed to get member by person_id ${personId}`,
            undefined,
            error as Error
          );
    }
  }

  /**
   * Get member by Cognito ID
   */
  async getMemberByCognitoId(cognitoId: string): Promise<MemberLookupResponse> {
    try {
      const response = await this.client.get<MemberLookupResponse>(
        `/api/v1/member/cognito_id/${cognitoId}`
      );
      return response.data;
    } catch (error) {
      throw error instanceof ApiError
        ? error
        : new ApiError(
            `Failed to get member by cognito_id ${cognitoId}`,
            undefined,
            error as Error
          );
    }
  }
}
