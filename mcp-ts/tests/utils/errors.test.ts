/**
 * Tests for error utilities
 */

import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import {
  McpServerError,
  ApiError,
  ConfigurationError,
  getErrorMessage,
  createErrorResponse,
} from '../../src/utils/errors.js';

describe('Error Utilities', () => {
  describe('McpServerError', () => {
    it('should create error with message', () => {
      const error = new McpServerError('Test error');
      
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(McpServerError);
      expect(error.message).toBe('Test error');
      expect(error.name).toBe('McpServerError');
    });

    it('should store cause error', () => {
      const cause = new Error('Original error');
      const error = new McpServerError('Wrapped error', cause);
      
      expect(error.cause).toBe(cause);
    });
  });

  describe('ApiError', () => {
    it('should create API error with status code', () => {
      const error = new ApiError('API failed', 404);
      
      expect(error).toBeInstanceOf(McpServerError);
      expect(error).toBeInstanceOf(ApiError);
      expect(error.message).toBe('API failed');
      expect(error.statusCode).toBe(404);
      expect(error.name).toBe('ApiError');
    });

    it('should create API error without status code', () => {
      const error = new ApiError('Network error');
      
      expect(error.statusCode).toBeUndefined();
    });

    it('should store cause error', () => {
      const cause = new Error('Network timeout');
      const error = new ApiError('Request failed', 500, cause);
      
      expect(error.cause).toBe(cause);
      expect(error.statusCode).toBe(500);
    });
  });

  describe('ConfigurationError', () => {
    it('should create configuration error', () => {
      const error = new ConfigurationError('Invalid config');
      
      expect(error).toBeInstanceOf(McpServerError);
      expect(error).toBeInstanceOf(ConfigurationError);
      expect(error.message).toBe('Invalid config');
      expect(error.name).toBe('ConfigurationError');
    });
  });

  describe('getErrorMessage', () => {
    it('should extract message from Error object', () => {
      const error = new Error('Test error message');
      expect(getErrorMessage(error)).toBe('Test error message');
    });

    it('should extract message from custom error', () => {
      const error = new ApiError('API error', 500);
      expect(getErrorMessage(error)).toBe('API error');
    });

    it('should convert string to message', () => {
      expect(getErrorMessage('Simple string error')).toBe('Simple string error');
    });

    it('should convert number to string', () => {
      expect(getErrorMessage(404)).toBe('404');
    });

    it('should convert object to string', () => {
      const obj = { code: 'ERR_001', detail: 'Something went wrong' };
      expect(getErrorMessage(obj)).toBe('[object Object]');
    });

    it('should handle null and undefined', () => {
      expect(getErrorMessage(null)).toBe('null');
      expect(getErrorMessage(undefined)).toBe('undefined');
    });
  });

  describe('createErrorResponse', () => {
    beforeEach(() => {
      // Mock console.error to avoid noise in test output
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should create error response from Error object', () => {
      const error = new Error('Test error');
      const response = createErrorResponse(error);
      
      expect(response).toEqual({
        content: [
          {
            type: 'text',
            text: 'Error: Test error',
          },
        ],
        isError: true,
      });
    });

    it('should create error response with context', () => {
      const error = new Error('Connection failed');
      const response = createErrorResponse(error, 'Database operation');
      
      expect(response).toEqual({
        content: [
          {
            type: 'text',
            text: 'Error: Database operation: Connection failed',
          },
        ],
        isError: true,
      });
    });

    it('should create error response from string', () => {
      const response = createErrorResponse('Something went wrong');
      
      expect(response.content[0].text).toBe('Error: Something went wrong');
      expect(response.isError).toBe(true);
    });

    it('should create error response from ApiError', () => {
      const error = new ApiError('API request failed', 500);
      const response = createErrorResponse(error, 'Health check');
      
      expect(response.content[0].text).toBe('Error: Health check: API request failed');
      expect(response.isError).toBe(true);
    });
  });
});
