import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import * as http from 'http';
import * as crypto from 'crypto';
import type { IscMcpServerConfig, McpMode } from "./IscMcpServerConfig.js";
import type { ISCTenantInfo, IscTenantManager } from "./IscTenantManager.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { ClientCredentialsOAuthClientProvider } from "./ClientCredentialsOAuthClientProvider.js";
import { Client } from "@modelcontextprotocol/sdk/client";
import { SchemaBuilder, type MyProperty } from "./SchemaBuilder.js";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { bestMatch, getVersion } from "./utils.js";


type ToolResult = Awaited<ReturnType<typeof Client.prototype.listTools>>
type Tool = ToolResult['tools'][number]

export class IscMcpServer {
    private server: McpServer;
    private mode: McpMode
    private transport: StreamableHTTPServerTransport | StdioServerTransport | undefined = undefined
    private httpServer: http.Server | undefined = undefined;
    private port: number = 0; // 0 means auto-assign
    private host: string = 'localhost';
    private iscTenantManager: IscTenantManager

    // maps tools and tenant if in the future there are any "discrepancy" between tenants.
    private tenantByTools: Map<string, ISCTenantInfo[]> = new Map()

    // Mapping between tenant 
    private eligleTenants: Map<string, ISCTenantInfo> = new Map()
    private clients: Map<string, Client> = new Map()

    // Mapping between tenant and tools
    private toolsByTenant: Map<string, Tool[]> = new Map()

    constructor(config: IscMcpServerConfig) {
        this.port = config.port || 0; // Use 0 to let system auto-assign available port
        this.host = config.host || 'localhost';
        this.mode = config.mode
        this.iscTenantManager = config.iscTenantManager



        // Create MCP server instance with enhanced capabilities
        this.server = new McpServer({
            name: "isc-mcp-server",
            version: getVersion(),
        }, {
            capabilities: {}
        });

    }

    /**
     * Get server status information
     */
    getServerStatus(): { running: boolean; url?: string; mcpUrl?: string; port?: number } {
        if (this.isRunning()) {
            return {
                running: true,
                url: this.getServerUrl(),
                mcpUrl: this.getMcpUrl(),
                port: this.getPort()
            };
        }
        return { running: false };
    }

    /**
     * Get the actual port the server is running on
     */
    getPort(): number {
        if (this.mode === "http") return this.port;
        throw new Error("Invalid state. Cannot call getPort for mode "
            + this.mode
        );

    }

    /**
     * Get the server URL
     */
    getServerUrl(): string {
        if (this.mode === "http") return `http://${this.host}:${this.port}`;
        throw new Error("Invalid state. Cannot call getServerUrl for mode "
            + this.mode
        );
    }

    /**
     * Get the MCP endpoint URL
     */
    getMcpUrl(): string {
        if (this.mode === "http") return `http://${this.host}:${this.port}/mcp`;
        throw new Error("Invalid state. Cannot call getMcpUrl for mode "
            + this.mode
        );
    }

    /**
     * Check if the server is running
     */
    isRunning(): boolean {
        return this.httpServer !== null && this.transport !== null;
    }


    private async listTenants() {
        const tenants = await this.iscTenantManager.getTenants();






        for (const tenantInfo of tenants) {
            const tenantName = tenantInfo.tenantName
            try {
                const mcpUrl = `${tenantInfo.baseUrl}/v2025/access-requests/mcp`
                const transport = new StreamableHTTPClientTransport(
                    new URL(mcpUrl),
                    {
                        authProvider: new ClientCredentialsOAuthClientProvider(
                            {
                                client_id: tenantInfo.clientId,
                                client_secret: tenantInfo.clientSecret,
                            },
                            tenantInfo.tokenUrl)
                    }
                )
                const client = new Client(
                    {
                        name: "isc-mcp-server-client",
                        version: getVersion(),
                    }
                );

                // @ts-ignore I still don't understand why connect does not accept the class StreamableHTTPClientTransport...
                await client.connect(transport);
                const result = await client.listTools()

                this.eligleTenants.set(tenantName, tenantInfo)
                this.toolsByTenant.set(tenantName, result.tools)
                this.clients.set(tenantName, client)
                result.tools.forEach(tool => {
                    const tenants = this.tenantByTools.get(tool.name) ?? []
                    tenants.push(tenantInfo)
                    this.tenantByTools.set(tool.name, tenants)
                })
            } catch (error) {
                console.error(`Failed to connect to MCP for tenant ${tenantName}:`, error);
            }
        }

        if (this.eligleTenants.size === 0) {
            throw new Error("No eligle tenant found");
        }
    }


    public async registerTools() {
        await this.listTenants()
        this.tenantByTools.forEach((tenantInfoArr, toolName) => {
            // At this point, we'll make the assumption that the tools have the same signature
            // accross tenants. I'm taking the first tenant in the list to get the tools, and then the tool itself
            const tools = this.toolsByTenant.get(tenantInfoArr[0]?.tenantName!)
            const tool = tools?.find(x => x.name === toolName)
            if (tool === undefined) {
                console.error(`Tool ${toolName} not found`)
                return
            }

            const needsTenant = tenantInfoArr?.length > 1
            const required = needsTenant ? ["tenantName"].concat(tool.inputSchema.required!).filter(Boolean) : tool.inputSchema.required
            const schemaObject = new SchemaBuilder(required)
            if (needsTenant) {
                // If more than 1 tenant, need to have a tenant name
                // Adding tenantName as a required argument
                // @ts-ignore 
                schemaObject.addProperty("tenantName", {
                    type: "string",
                    "description": "You must specify the tenant name for which this command is for"

                })
            }
            if (tool?.inputSchema.properties) {
                Object.entries(tool.inputSchema.properties).forEach(([name, prop]) => {
                    schemaObject.addProperty(name, prop as MyProperty)
                })
            }

            this.server.registerTool(toolName, {
                title: tool.title,
                description: tool.description,
                inputSchema: schemaObject.build(),

                // no output schema in ISC tool apparently
                // @ts-ignore
                outputSchema: tool.outputSchema!,
                annotations: tool.annotations
            },
                async (args: any) => {
                    // console.log(args);
                    if (needsTenant && !args.tenantName) {
                        // cf. https://www.mcpevals.io/blog/mcp-error-codes
                        throw new McpError(ErrorCode.InvalidParams, "tenantName is mandatory")
                    }

                    let client = this.clients.get(tenantInfoArr[0]?.tenantName!)
                    if (needsTenant) {
                        const requestedTenantInfo = bestMatch(tenantInfoArr, args.tenantName)
                        if (requestedTenantInfo === undefined) {
                            throw new Error(`Could not find a tenant in the configuration for [${args.tenantName}]`);

                        }
                        client = this.clients.get(requestedTenantInfo.tenantName)
                    }

                    return await client?.callTool({
                        name: toolName,
                        arguments: args
                    });
                }

            )


        })
    }


    async startHttp(): Promise<void> {
        console.error(`Starting ISC MCP Server with HTTP transport on port ${this.port}...`);

        // Create StreamableHTTPServerTransport with session support
        this.transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => crypto.randomBytes(16).toString('hex'),
            onsessioninitialized: (sessionId: string) => {
                console.log(`MCP session initialized: ${sessionId}`);
            },
            onsessionclosed: (sessionId: string) => {
                console.log(`MCP session closed: ${sessionId}`);
            },
            enableJsonResponse: false, // Use SSE streaming
            allowedHosts: ['localhost', '127.0.0.1'],
            allowedOrigins: ['*'],
            enableDnsRebindingProtection: false
        });

        // Set up event handlers
        this.transport.onclose = () => {
            console.log('MCP transport connection closed');
        };

        this.transport.onerror = (error: Error) => {
            console.error('MCP transport error:', error);
        };

        // Connect the server to the transport
        await this.server.connect(this.transport);

        // Create HTTP server
        this.httpServer = http.createServer((req, res) => {
            // Enable CORS
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Id');

            if (req.method === 'OPTIONS') {
                res.writeHead(200);
                res.end();
                return;
            }

            // Handle all MCP requests through the transport
            if (req.method === 'POST') {
                let body = '';
                req.on('data', chunk => {
                    body += chunk.toString();
                });

                req.on('end', () => {
                    try {
                        const parsedBody = JSON.parse(body);
                        (this.transport! as StreamableHTTPServerTransport).handleRequest(req, res, parsedBody);
                    } catch (error) {
                        (this.transport! as StreamableHTTPServerTransport).handleRequest(req, res);
                    }
                });
            } else {
                // Handle GET and DELETE requests
                (this.transport! as StreamableHTTPServerTransport).handleRequest(req, res);
            }
        });

        // Listen on available port (0 means auto-assign)
        await new Promise<void>((resolve, reject) => {
            this.httpServer!.listen(this.port, this.host, () => {
                const address = this.httpServer!.address();
                if (address && typeof address === 'object') {
                    this.port = address.port; // Get the actual assigned port
                    console.error(`ISC MCP Server running on http://${this.host}:${this.port}`);
                    console.error(`MCP endpoint: http://${this.host}:${this.port}/mcp`);
                    resolve();
                } else {
                    reject(new Error('Failed to get server address'));
                }
            });

            this.httpServer!.on('error', (error: any) => {
                if (error.code === 'EADDRINUSE') {
                    console.error(`Port ${this.port} is already in use, trying another port...`);
                    // If specified port is in use, try auto-assignment
                    this.port = 0;
                    this.httpServer!.listen(0, this.host);
                } else {
                    reject(error);
                }
            });
        });

    }

    async startStdio() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error("MCP Server running on stdio");
    }

    async start(): Promise<void> {
        try {
            if (this.mode === "http") {
                await this.startHttp()
            } else {
                await this.startStdio()
            }

        } catch (error) {
            console.error("Failed to start ISC MCP Server:", error);
            throw error;
        }
    }

    async stop(): Promise<void> {
        try {
            if (this.transport) {
                await this.transport.close();
                this.transport = undefined;
            }

            if (this.httpServer) {
                await new Promise<void>((resolve) => {
                    this.httpServer!.close(() => {
                        this.httpServer = undefined;
                        resolve();
                    });
                });
            }
        } catch (error) {
            console.error("Error stopping ISC MCP Server:", error);
        }
    }
}