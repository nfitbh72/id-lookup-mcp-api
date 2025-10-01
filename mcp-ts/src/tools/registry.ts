/**
 * Tool registry for managing MCP tools
 */

import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { ToolDefinition, ToolHandler } from "../types/index.js";
import { logger } from "../utils/logger.js";

/**
 * Registry for managing MCP tools
 */
export class ToolRegistry {
  private readonly tools = new Map<string, ToolDefinition>();

  /**
   * Register a new tool
   */
  register<TArgs = any, TResult = any>(
    def: Tool,
    handler: ToolHandler<TArgs, TResult>
  ): void {
    if (this.tools.has(def.name)) {
      logger.warn(`Tool '${def.name}' is already registered. Overwriting.`);
    }

    this.tools.set(def.name, { def, handler });
    logger.debug(`Registered tool: ${def.name}`);
  }

  /**
   * Get a tool by name
   */
  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  /**
   * Check if a tool exists
   */
  has(name: string): boolean {
    return this.tools.has(name);
  }

  /**
   * Get all tool definitions
   */
  getAllDefinitions(): Tool[] {
    return Array.from(this.tools.values()).map(({ def }) => def);
  }

  /**
   * Get all tool names
   */
  getAllNames(): string[] {
    return Array.from(this.tools.keys());
  }

  /**
   * Get the number of registered tools
   */
  get size(): number {
    return this.tools.size;
  }

  /**
   * Clear all registered tools
   */
  clear(): void {
    this.tools.clear();
    logger.debug("Cleared all registered tools");
  }
}
