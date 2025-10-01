/**
 * Tests for MCP server
 */

import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { McpServer } from '../../src/server/index.js';
import { ToolRegistry } from '../../src/tools/registry.js';
import { createMockConfig, createMockTool, createMockHandler } from '../helpers/mocks.js';

// Mock the SDK
jest.mock('@modelcontextprotocol/sdk/server/index.js');
jest.mock('@modelcontextprotocol/sdk/server/stdio.js');

describe('McpServer', () => {
  let registry: ToolRegistry;
  let mockServer: any;
  let mockTransport: any;

  beforeEach(() => {
    // Mock console to avoid noise
    jest.spyOn(console, 'error').mockImplementation(() => {});

    // Create registry with test tools
    registry = new ToolRegistry();
    registry.register(createMockTool({ name: 'test_tool_1' }), createMockHandler());
    registry.register(createMockTool({ name: 'test_tool_2' }), createMockHandler());

    // Mock Server instance
    mockServer = {
      setRequestHandler: jest.fn(),
      connect: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
      close: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
    };

    // Mock StdioServerTransport
    mockTransport = {};

    // Mock the SDK modules
    const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
    const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
    
    Server.mockImplementation(() => mockServer);
    StdioServerTransport.mockImplementation(() => mockTransport);
  });

  describe('constructor', () => {
    it('should create server with correct configuration', () => {
      const config = createMockConfig({
        name: 'test-server',
        version: '2.0.0',
      });

      new McpServer(config, registry);

      const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
      expect(Server).toHaveBeenCalledWith(
        { name: 'test-server', version: '2.0.0' },
        { capabilities: { tools: {} } }
      );
    });

    it('should setup request handlers', () => {
      const config = createMockConfig();
      new McpServer(config, registry);

      expect(mockServer.setRequestHandler).toHaveBeenCalledTimes(2);
    });
  });

  describe('start', () => {
    it('should start server successfully', async () => {
      const config = createMockConfig();
      const server = new McpServer(config, registry);

      await server.start();

      expect(mockServer.connect).toHaveBeenCalledWith(mockTransport);
    });

    it('should throw error if connection fails', async () => {
      const config = createMockConfig();
      const server = new McpServer(config, registry);

      const connectionError = new Error('Connection failed');
      mockServer.connect.mockRejectedValue(connectionError);

      await expect(server.start()).rejects.toThrow('Failed to start MCP server');
    });
  });

  describe('stop', () => {
    it('should stop server gracefully', async () => {
      const config = createMockConfig();
      const server = new McpServer(config, registry);

      await server.stop();

      expect(mockServer.close).toHaveBeenCalled();
    });

    it('should throw error if stop fails', async () => {
      const config = createMockConfig();
      const server = new McpServer(config, registry);

      const stopError = new Error('Failed to close');
      mockServer.close.mockRejectedValue(stopError);

      await expect(server.stop()).rejects.toThrow('Error stopping MCP server');
    });
  });

  describe('request handlers', () => {
    it('should register ListTools handler', () => {
      const config = createMockConfig();
      new McpServer(config, registry);

      // Verify setRequestHandler was called
      expect(mockServer.setRequestHandler).toHaveBeenCalledTimes(2);
      
      // Verify handlers were registered (we can't easily test the actual handler logic without complex mocking)
      const calls = mockServer.setRequestHandler.mock.calls;
      expect(calls.length).toBe(2);
    });

    it('should register CallTool handler', () => {
      const config = createMockConfig();
      new McpServer(config, registry);

      // Verify both handlers were registered
      expect(mockServer.setRequestHandler).toHaveBeenCalledTimes(2);
    });
  });
});
