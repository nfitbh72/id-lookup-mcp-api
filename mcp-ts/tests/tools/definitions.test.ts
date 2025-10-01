/**
 * Tests for tool definitions
 */

import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import {
  HEALTH_CHECK_TOOL,
  LOOKUP_BY_MEMBER_ID_TOOL,
  LOOKUP_BY_PERSON_ID_TOOL,
  LOOKUP_BY_COGNITO_ID_TOOL,
  createHealthCheckHandler,
  createLookupByMemberIdHandler,
  createLookupByPersonIdHandler,
  createLookupByCognitoIdHandler,
} from '../../src/tools/definitions.js';
import { IApiClient } from '../../src/types/index.js';
import {
  createMockHealthResponse,
  createMockMemberResponse,
} from '../helpers/mocks.js';
import { ApiError } from '../../src/utils/errors.js';

describe('Tool Definitions', () => {
  let mockApiClient: jest.Mocked<IApiClient>;

  beforeEach(() => {
    // Mock console to avoid noise
    jest.spyOn(console, 'error').mockImplementation(() => {});

    // Create mock API client
    mockApiClient = {
      healthCheck: jest.fn(),
      getMemberByMemberId: jest.fn(),
      getMemberByPersonId: jest.fn(),
      getMemberByCognitoId: jest.fn(),
    };
  });

  describe('Tool Schemas', () => {
    it('HEALTH_CHECK_TOOL should have correct schema', () => {
      expect(HEALTH_CHECK_TOOL).toEqual({
        name: 'health_db',
        description: 'Checks database connectivity via /api/v1/health/db',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      });
    });

    it('LOOKUP_BY_MEMBER_ID_TOOL should have correct schema', () => {
      expect(LOOKUP_BY_MEMBER_ID_TOOL).toEqual({
        name: 'lookup_by_member_id',
        description: 'Lookup IDs by member_id',
        inputSchema: {
          type: 'object',
          properties: {
            member_id: {
              type: 'integer',
              description: 'The member ID to lookup',
            },
          },
          required: ['member_id'],
        },
      });
    });

    it('LOOKUP_BY_PERSON_ID_TOOL should have correct schema', () => {
      expect(LOOKUP_BY_PERSON_ID_TOOL).toEqual({
        name: 'lookup_by_person_id',
        description: 'Lookup IDs by person_id',
        inputSchema: {
          type: 'object',
          properties: {
            person_id: {
              type: 'integer',
              description: 'The person ID to lookup',
            },
          },
          required: ['person_id'],
        },
      });
    });

    it('LOOKUP_BY_COGNITO_ID_TOOL should have correct schema', () => {
      expect(LOOKUP_BY_COGNITO_ID_TOOL).toEqual({
        name: 'lookup_by_cognito_id',
        description: 'Lookup IDs by cognito_id',
        inputSchema: {
          type: 'object',
          properties: {
            cognito_id: {
              type: 'string',
              description: 'The Cognito ID to lookup',
            },
          },
          required: ['cognito_id'],
        },
      });
    });
  });

  describe('createHealthCheckHandler', () => {
    it('should return OK response when health check succeeds', async () => {
      const mockResponse = createMockHealthResponse({ status: 'Healthy' });
      mockApiClient.healthCheck.mockResolvedValue(mockResponse);

      const handler = createHealthCheckHandler(mockApiClient);
      const result = await handler();

      expect(mockApiClient.healthCheck).toHaveBeenCalled();
      expect(result).toEqual({
        content: [
          { type: 'text', text: 'OK' },
          { type: 'text', text: JSON.stringify(mockResponse, null, 2) },
        ],
      });
    });

    it('should return UNHEALTHY when status is not Healthy', async () => {
      const mockResponse = createMockHealthResponse({ status: 'Degraded' });
      mockApiClient.healthCheck.mockResolvedValue(mockResponse);

      const handler = createHealthCheckHandler(mockApiClient);
      const result = await handler();

      expect(result.content[0].text).toBe('UNHEALTHY');
    });

    it('should return error response on API failure', async () => {
      mockApiClient.healthCheck.mockRejectedValue(
        new ApiError('Connection failed', 500)
      );

      const handler = createHealthCheckHandler(mockApiClient);
      const result = await handler();

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error');
    });
  });

  describe('createLookupByMemberIdHandler', () => {
    it('should return member data on success', async () => {
      const mockMember = createMockMemberResponse({ memberId: 12345 });
      mockApiClient.getMemberByMemberId.mockResolvedValue(mockMember);

      const handler = createLookupByMemberIdHandler(mockApiClient);
      const result = await handler({ member_id: 12345 });

      expect(mockApiClient.getMemberByMemberId).toHaveBeenCalledWith(12345);
      expect(result).toEqual({
        content: [
          { type: 'text', text: JSON.stringify(mockMember, null, 2) },
        ],
      });
    });

    it('should return error response on API failure', async () => {
      mockApiClient.getMemberByMemberId.mockRejectedValue(
        new ApiError('Member not found', 404)
      );

      const handler = createLookupByMemberIdHandler(mockApiClient);
      const result = await handler({ member_id: 99999 });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error');
      expect(result.content[0].text).toContain('99999');
    });

    it('should handle different member IDs', async () => {
      const handler = createLookupByMemberIdHandler(mockApiClient);
      
      mockApiClient.getMemberByMemberId.mockResolvedValue(
        createMockMemberResponse()
      );

      await handler({ member_id: 1 });
      expect(mockApiClient.getMemberByMemberId).toHaveBeenCalledWith(1);

      await handler({ member_id: 999999 });
      expect(mockApiClient.getMemberByMemberId).toHaveBeenCalledWith(999999);
    });
  });

  describe('createLookupByPersonIdHandler', () => {
    it('should return member data on success', async () => {
      const mockMember = createMockMemberResponse({ personId: 67890 });
      mockApiClient.getMemberByPersonId.mockResolvedValue(mockMember);

      const handler = createLookupByPersonIdHandler(mockApiClient);
      const result = await handler({ person_id: 67890 });

      expect(mockApiClient.getMemberByPersonId).toHaveBeenCalledWith(67890);
      expect(result).toEqual({
        content: [
          { type: 'text', text: JSON.stringify(mockMember, null, 2) },
        ],
      });
    });

    it('should return error response on API failure', async () => {
      mockApiClient.getMemberByPersonId.mockRejectedValue(
        new ApiError('Person not found', 404)
      );

      const handler = createLookupByPersonIdHandler(mockApiClient);
      const result = await handler({ person_id: 99999 });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error');
      expect(result.content[0].text).toContain('99999');
    });
  });

  describe('createLookupByCognitoIdHandler', () => {
    it('should return member data on success', async () => {
      const mockMember = createMockMemberResponse({
        cognitoId: 'test-cognito-123',
      });
      mockApiClient.getMemberByCognitoId.mockResolvedValue(mockMember);

      const handler = createLookupByCognitoIdHandler(mockApiClient);
      const result = await handler({ cognito_id: 'test-cognito-123' });

      expect(mockApiClient.getMemberByCognitoId).toHaveBeenCalledWith(
        'test-cognito-123'
      );
      expect(result).toEqual({
        content: [
          { type: 'text', text: JSON.stringify(mockMember, null, 2) },
        ],
      });
    });

    it('should return error response on API failure', async () => {
      mockApiClient.getMemberByCognitoId.mockRejectedValue(
        new ApiError('Cognito ID not found', 404)
      );

      const handler = createLookupByCognitoIdHandler(mockApiClient);
      const result = await handler({ cognito_id: 'invalid-id' });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error');
      expect(result.content[0].text).toContain('invalid-id');
    });

    it('should handle various cognito ID formats', async () => {
      const handler = createLookupByCognitoIdHandler(mockApiClient);
      mockApiClient.getMemberByCognitoId.mockResolvedValue(
        createMockMemberResponse()
      );

      const cognitoIds = [
        'simple-id',
        'user@example.com',
        'uuid-1234-5678-90ab-cdef',
        'id_with_underscores',
      ];

      for (const id of cognitoIds) {
        await handler({ cognito_id: id });
        expect(mockApiClient.getMemberByCognitoId).toHaveBeenCalledWith(id);
      }
    });
  });

  describe('Error handling consistency', () => {
    it('all handlers should return consistent error format', async () => {
      const error = new Error('Test error');
      
      mockApiClient.healthCheck.mockRejectedValue(error);
      mockApiClient.getMemberByMemberId.mockRejectedValue(error);
      mockApiClient.getMemberByPersonId.mockRejectedValue(error);
      mockApiClient.getMemberByCognitoId.mockRejectedValue(error);

      const handlers = [
        createHealthCheckHandler(mockApiClient)(),
        createLookupByMemberIdHandler(mockApiClient)({ member_id: 1 }),
        createLookupByPersonIdHandler(mockApiClient)({ person_id: 1 }),
        createLookupByCognitoIdHandler(mockApiClient)({ cognito_id: 'test' }),
      ];

      const results = await Promise.all(handlers);

      results.forEach(result => {
        expect(result.isError).toBe(true);
        expect(result.content).toHaveLength(1);
        expect(result.content[0].type).toBe('text');
        expect(result.content[0].text).toContain('Error');
      });
    });
  });
});
