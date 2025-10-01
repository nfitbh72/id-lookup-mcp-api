/**
 * Tests for configuration module
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { getConfig, validateConfig } from '../../src/config/index.js';
import { ConfigurationError } from '../../src/utils/errors.js';

describe('Configuration Module', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment before each test
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe('getConfig', () => {
    it('should return default configuration when no env vars are set', () => {
      delete process.env.MCP_SERVER_NAME;
      delete process.env.MCP_SERVER_VERSION;
      delete process.env.ID_LOOKUP_API_URL;

      const config = getConfig();

      expect(config).toEqual({
        name: 'id-lookup-mcp-server',
        version: '1.0.0',
        apiBaseUrl: 'http://localhost:8080',
      });
    });

    it('should use environment variables when provided', () => {
      process.env.MCP_SERVER_NAME = 'custom-server';
      process.env.MCP_SERVER_VERSION = '2.0.0';
      process.env.ID_LOOKUP_API_URL = 'http://api.example.com:9000';

      const config = getConfig();

      expect(config).toEqual({
        name: 'custom-server',
        version: '2.0.0',
        apiBaseUrl: 'http://api.example.com:9000',
      });
    });

    it('should use partial environment variables with defaults', () => {
      process.env.MCP_SERVER_NAME = 'partial-server';
      delete process.env.MCP_SERVER_VERSION;
      delete process.env.ID_LOOKUP_API_URL;

      const config = getConfig();

      expect(config.name).toBe('partial-server');
      expect(config.version).toBe('1.0.0');
      expect(config.apiBaseUrl).toBe('http://localhost:8080');
    });
  });

  describe('validateConfig', () => {
    it('should not throw for valid configuration', () => {
      const validConfig = {
        name: 'test-server',
        version: '1.0.0',
        apiBaseUrl: 'http://localhost:8080',
      };

      expect(() => validateConfig(validConfig)).not.toThrow();
    });

    it('should throw ConfigurationError for empty name', () => {
      const invalidConfig = {
        name: '',
        version: '1.0.0',
        apiBaseUrl: 'http://localhost:8080',
      };

      expect(() => validateConfig(invalidConfig)).toThrow('Server name cannot be empty');
    });

    it('should throw ConfigurationError for whitespace-only name', () => {
      const invalidConfig = {
        name: '   ',
        version: '1.0.0',
        apiBaseUrl: 'http://localhost:8080',
      };

      expect(() => validateConfig(invalidConfig)).toThrow('Server name cannot be empty');
    });

    it('should throw ConfigurationError for empty version', () => {
      const invalidConfig = {
        name: 'test-server',
        version: '',
        apiBaseUrl: 'http://localhost:8080',
      };

      expect(() => validateConfig(invalidConfig)).toThrow('Server version cannot be empty');
    });

    it('should throw ConfigurationError for empty API URL', () => {
      const invalidConfig = {
        name: 'test-server',
        version: '1.0.0',
        apiBaseUrl: '',
      };

      expect(() => validateConfig(invalidConfig)).toThrow('API base URL cannot be empty');
    });

    it('should throw ConfigurationError for invalid URL format', () => {
      const invalidConfig = {
        name: 'test-server',
        version: '1.0.0',
        apiBaseUrl: 'not-a-valid-url',
      };

      expect(() => validateConfig(invalidConfig)).toThrow('Invalid API base URL');
    });

    it('should accept various valid URL formats', () => {
      const validUrls = [
        'http://localhost:8080',
        'https://api.example.com',
        'http://192.168.1.1:3000',
        'https://api.example.com:443/path',
      ];

      validUrls.forEach(url => {
        const config = {
          name: 'test-server',
          version: '1.0.0',
          apiBaseUrl: url,
        };

        expect(() => validateConfig(config)).not.toThrow();
      });
    });
  });
});
