/**
 * MCP Server setup and initialization
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { ServerConfig } from "../types/index.js";
import { ToolRegistry } from "../tools/registry.js";
import { logger } from "../utils/logger.js";
import { McpServerError } from "../utils/errors.js";

/**
 * MCP Server wrapper class
 */
export class McpServer {
  private readonly server: Server;
  private readonly toolRegistry: ToolRegistry;
  private readonly config: ServerConfig;

  constructor(config: ServerConfig, toolRegistry: ToolRegistry) {
    this.config = config;
    this.toolRegistry = toolRegistry;

    // Create server with tool capability
    this.server = new Server(
      { name: config.name, version: config.version },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupRequestHandlers();
  }

  /**
   * Setup MCP request handlers
   */
  private setupRequestHandlers(): void {
    // Handle list tools request
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      logger.debug("Handling ListTools request");
      return {
        tools: this.toolRegistry.getAllDefinitions(),
      };
    });

    // Handle call tool request
    this.server.setRequestHandler(CallToolRequestSchema, async (req) => {
      const { name, arguments: args = {} } = req.params || {};

      logger.debug(`Handling CallTool request: ${name}`);

      if (!name || !this.toolRegistry.has(name)) {
        const errorMsg = `Unknown tool: ${name}`;
        logger.error(errorMsg);
        throw new McpServerError(errorMsg);
      }

      const tool = this.toolRegistry.get(name);
      if (!tool) {
        const errorMsg = `Tool not found: ${name}`;
        logger.error(errorMsg);
        throw new McpServerError(errorMsg);
      }

      return await tool.handler(args);
    });
  }

  /**
   * Start the server with stdio transport
   */
  async start(): Promise<void> {
    try {
      logger.info(`Starting ${this.config.name} v${this.config.version}`);
      logger.info(`API Base URL: ${this.config.apiBaseUrl}`);
      logger.info(`Registered tools: ${this.toolRegistry.size}`);

      const transport = new StdioServerTransport();
      await this.server.connect(transport);

      logger.info("MCP Server started successfully - stdio transport connected");
    } catch (error) {
      logger.error("Failed to start MCP server", error);
      throw new McpServerError(
        "Failed to start MCP server",
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Stop the server gracefully
   */
  async stop(): Promise<void> {
    try {
      logger.info("Stopping MCP server...");
      await this.server.close();
      logger.info("MCP server stopped successfully");
    } catch (error) {
      logger.error("Error stopping MCP server", error);
      throw new McpServerError(
        "Error stopping MCP server",
        error instanceof Error ? error : undefined
      );
    }
  }
}
