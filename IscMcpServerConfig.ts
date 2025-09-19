import type { IscTenantManager } from "./IscTenantManager.js"

export type McpMode = "stdio" | "http"

export interface IscMcpServerConfig {
    mode: McpMode
    port?: number
    host?: string
    iscTenantManager: IscTenantManager
}

