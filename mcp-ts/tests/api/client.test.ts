/**
 * Tests for API client
 */

import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import axios from 'axios';
import { IdLookupApiClient } from '../../src/api/client.js';
import { ApiError } from '../../src/utils/errors.js';
import {
  createMockConfig,
  createMockHealthResponse,
  createMockMemberResponse,
  createMockAxiosResponse,
  createMockAxiosError,
} from '../helpers/mocks.js';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('IdLookupApiClient', () => {
  let client: IdLookupApiClient;
  let mockAxiosInstance: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Mock console to avoid noise
    jest.spyOn(console, 'error').mockImplementation(() => {});

    // Create mock axios instance
    mockAxiosInstance = {
      get: jest.fn(),
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      },
    };

    mockedAxios.create.mockReturnValue(mockAxiosInstance as any);

    // Create client
    const config = createMockConfig();
    client = new IdLookupApiClient(config);
  });

  describe('constructor', () => {
    it('should create axios instance with correct config', () => {
      const config = createMockConfig({
        apiBaseUrl: 'http://test-api:9000',
        name: 'test-client',
        version: '2.0.0',
      });

      new IdLookupApiClient(config);

      expect(mockedAxios.create).toHaveBeenCalledWith({
        baseURL: 'http://test-api:9000',
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'test-client/2.0.0',
        },
      });
    });

    it('should setup request and response interceptors', () => {
      expect(mockAxiosInstance.interceptors.request.use).toHaveBeenCalled();
      expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalled();
    });
  });

  describe('healthCheck', () => {
    it('should return health check response on success', async () => {
      const mockResponse = createMockHealthResponse({ status: 'Healthy' });
      mockAxiosInstance.get.mockResolvedValue(
        createMockAxiosResponse(mockResponse)
      );

      const result = await client.healthCheck();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/api/v1/health/db');
      expect(result).toEqual(mockResponse);
    });

    it('should throw ApiError on request failure', async () => {
      const axiosError = createMockAxiosError('Network error');
      mockAxiosInstance.get.mockRejectedValue(axiosError);

      await expect(client.healthCheck()).rejects.toThrow(ApiError);
    });

    it('should throw ApiError with status code on HTTP error', async () => {
      const axiosError = createMockAxiosError('Service unavailable', 503);
      mockAxiosInstance.get.mockRejectedValue(axiosError);

      await expect(client.healthCheck()).rejects.toThrow(ApiError);
    });
  });

  describe('getMemberByMemberId', () => {
    it('should return member data on success', async () => {
      const mockMember = createMockMemberResponse({ memberId: 12345 });
      mockAxiosInstance.get.mockResolvedValue(
        createMockAxiosResponse(mockMember)
      );

      const result = await client.getMemberByMemberId(12345);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/api/v1/member/member_id/12345'
      );
      expect(result).toEqual(mockMember);
    });

    it('should throw ApiError on failure', async () => {
      const axiosError = createMockAxiosError('Member not found', 404);
      mockAxiosInstance.get.mockRejectedValue(axiosError);

      await expect(client.getMemberByMemberId(99999)).rejects.toThrow(ApiError);
    });

    it('should include member_id in error message', async () => {
      const axiosError = createMockAxiosError('Not found', 404);
      mockAxiosInstance.get.mockRejectedValue(axiosError);

      await expect(client.getMemberByMemberId(12345)).rejects.toThrow(
        expect.objectContaining({
          message: expect.stringContaining('12345'),
        })
      );
    });
  });

  describe('getMemberByPersonId', () => {
    it('should return member data on success', async () => {
      const mockMember = createMockMemberResponse({ personId: 67890 });
      mockAxiosInstance.get.mockResolvedValue(
        createMockAxiosResponse(mockMember)
      );

      const result = await client.getMemberByPersonId(67890);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/api/v1/member/person_id/67890'
      );
      expect(result).toEqual(mockMember);
    });

    it('should throw ApiError on failure', async () => {
      const axiosError = createMockAxiosError('Person not found', 404);
      mockAxiosInstance.get.mockRejectedValue(axiosError);

      await expect(client.getMemberByPersonId(99999)).rejects.toThrow(ApiError);
    });
  });

  describe('getMemberByCognitoId', () => {
    it('should return member data on success', async () => {
      const mockMember = createMockMemberResponse({
        cognitoId: 'test-cognito-123',
      });
      mockAxiosInstance.get.mockResolvedValue(
        createMockAxiosResponse(mockMember)
      );

      const result = await client.getMemberByCognitoId('test-cognito-123');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/api/v1/member/cognito_id/test-cognito-123'
      );
      expect(result).toEqual(mockMember);
    });

    it('should throw ApiError on failure', async () => {
      const axiosError = createMockAxiosError('Cognito ID not found', 404);
      mockAxiosInstance.get.mockRejectedValue(axiosError);

      await expect(
        client.getMemberByCognitoId('invalid-id')
      ).rejects.toThrow(ApiError);
    });

    it('should handle special characters in cognito_id', async () => {
      const cognitoId = 'user@example.com';
      const mockMember = createMockMemberResponse({ cognitoId });
      mockAxiosInstance.get.mockResolvedValue(
        createMockAxiosResponse(mockMember)
      );

      await client.getMemberByCognitoId(cognitoId);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        `/api/v1/member/cognito_id/${cognitoId}`
      );
    });
  });

  describe('error handling', () => {
    it('should handle network timeout errors', async () => {
      const timeoutError = createMockAxiosError('timeout of 10000ms exceeded');
      mockAxiosInstance.get.mockRejectedValue(timeoutError);

      await expect(client.healthCheck()).rejects.toThrow(ApiError);
    });

    it('should handle connection refused errors', async () => {
      const connectionError = createMockAxiosError('connect ECONNREFUSED');
      mockAxiosInstance.get.mockRejectedValue(connectionError);

      await expect(client.healthCheck()).rejects.toThrow(ApiError);
    });

    it('should preserve status codes in ApiError', async () => {
      const axiosError = createMockAxiosError('Bad Request', 400);
      
      // Mock the response interceptor to call our error handler
      const responseInterceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0];
      const errorHandler = responseInterceptor[1];
      
      // Simulate the error going through the interceptor
      const handledError = await errorHandler(axiosError).catch((e: any) => e);
      
      expect(handledError).toBeInstanceOf(ApiError);
      expect(handledError.statusCode).toBe(400);
    });
  });
});
