/**
 * Tests for tool registry
 */

import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { ToolRegistry } from '../../src/tools/registry.js';
import { createMockTool, createMockHandler } from '../helpers/mocks.js';

describe('ToolRegistry', () => {
  let registry: ToolRegistry;

  beforeEach(() => {
    registry = new ToolRegistry();
    // Mock console to avoid noise
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('register', () => {
    it('should register a new tool', () => {
      const tool = createMockTool({ name: 'test_tool' });
      const handler = jest.fn<() => Promise<any>>().mockResolvedValue({});

      registry.register(tool, handler);

      expect(registry.has('test_tool')).toBe(true);
      expect(registry.size).toBe(1);
    });

    it('should register multiple tools', () => {
      const tool1 = createMockTool({ name: 'tool_1' });
      const tool2 = createMockTool({ name: 'tool_2' });
      const handler = jest.fn<() => Promise<any>>().mockResolvedValue({});

      registry.register(tool1, handler);
      registry.register(tool2, handler);

      expect(registry.size).toBe(2);
      expect(registry.has('tool_1')).toBe(true);
      expect(registry.has('tool_2')).toBe(true);
    });

    it('should overwrite existing tool with warning', () => {
      const tool = createMockTool({ name: 'duplicate_tool' });
      const handler1 = jest.fn<() => Promise<any>>().mockResolvedValue({});
      const handler2 = jest.fn<() => Promise<any>>().mockResolvedValue({});

      registry.register(tool, handler1);
      registry.register(tool, handler2);

      expect(registry.size).toBe(1);
      const retrieved = registry.get('duplicate_tool');
      expect(retrieved?.handler).toBe(handler2);
    });
  });

  describe('get', () => {
    it('should retrieve registered tool', () => {
      const tool = createMockTool({ name: 'my_tool' });
      const handler = jest.fn<() => Promise<any>>().mockResolvedValue({});

      registry.register(tool, handler);
      const retrieved = registry.get('my_tool');

      expect(retrieved).toBeDefined();
      expect(retrieved?.def).toEqual(tool);
      expect(retrieved?.handler).toBe(handler);
    });

    it('should return undefined for non-existent tool', () => {
      const retrieved = registry.get('non_existent');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('has', () => {
    it('should return true for registered tool', () => {
      const tool = createMockTool({ name: 'existing_tool' });
      registry.register(tool, jest.fn<() => Promise<any>>().mockResolvedValue({}));

      expect(registry.has('existing_tool')).toBe(true);
    });

    it('should return false for non-registered tool', () => {
      expect(registry.has('missing_tool')).toBe(false);
    });
  });

  describe('getAllDefinitions', () => {
    it('should return empty array when no tools registered', () => {
      const definitions = registry.getAllDefinitions();
      expect(definitions).toEqual([]);
    });

    it('should return all tool definitions', () => {
      const tool1 = createMockTool({ name: 'tool_1' });
      const tool2 = createMockTool({ name: 'tool_2' });
      const tool3 = createMockTool({ name: 'tool_3' });

      registry.register(tool1, jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.register(tool2, jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.register(tool3, jest.fn<() => Promise<any>>().mockResolvedValue({}));

      const definitions = registry.getAllDefinitions();

      expect(definitions).toHaveLength(3);
      expect(definitions).toContainEqual(tool1);
      expect(definitions).toContainEqual(tool2);
      expect(definitions).toContainEqual(tool3);
    });

    it('should return only definitions, not handlers', () => {
      const tool = createMockTool({ name: 'test_tool' });
      registry.register(tool, jest.fn<() => Promise<any>>().mockResolvedValue({}));

      const definitions = registry.getAllDefinitions();

      expect(definitions[0]).toEqual(tool);
      expect(definitions[0]).not.toHaveProperty('handler');
    });
  });

  describe('getAllNames', () => {
    it('should return empty array when no tools registered', () => {
      const names = registry.getAllNames();
      expect(names).toEqual([]);
    });

    it('should return all tool names', () => {
      registry.register(createMockTool({ name: 'alpha' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.register(createMockTool({ name: 'beta' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.register(createMockTool({ name: 'gamma' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));

      const names = registry.getAllNames();

      expect(names).toHaveLength(3);
      expect(names).toContain('alpha');
      expect(names).toContain('beta');
      expect(names).toContain('gamma');
    });
  });

  describe('size', () => {
    it('should return 0 for empty registry', () => {
      expect(registry.size).toBe(0);
    });

    it('should return correct count after registrations', () => {
      registry.register(createMockTool({ name: 'tool_1' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      expect(registry.size).toBe(1);

      registry.register(createMockTool({ name: 'tool_2' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      expect(registry.size).toBe(2);

      registry.register(createMockTool({ name: 'tool_3' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      expect(registry.size).toBe(3);
    });

    it('should not increase size when overwriting tool', () => {
      const tool = createMockTool({ name: 'same_tool' });
      
      registry.register(tool, jest.fn<() => Promise<any>>().mockResolvedValue({}));
      expect(registry.size).toBe(1);

      registry.register(tool, jest.fn<() => Promise<any>>().mockResolvedValue({}));
      expect(registry.size).toBe(1);
    });
  });

  describe('clear', () => {
    it('should clear all registered tools', () => {
      registry.register(createMockTool({ name: 'tool_1' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.register(createMockTool({ name: 'tool_2' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.register(createMockTool({ name: 'tool_3' }), jest.fn<() => Promise<any>>().mockResolvedValue({}));

      expect(registry.size).toBe(3);

      registry.clear();

      expect(registry.size).toBe(0);
      expect(registry.getAllNames()).toEqual([]);
    });

    it('should allow re-registration after clear', () => {
      const tool = createMockTool({ name: 'test_tool' });
      
      registry.register(tool, jest.fn<() => Promise<any>>().mockResolvedValue({}));
      registry.clear();
      registry.register(tool, jest.fn<() => Promise<any>>().mockResolvedValue({}));

      expect(registry.size).toBe(1);
      expect(registry.has('test_tool')).toBe(true);
    });
  });
});
