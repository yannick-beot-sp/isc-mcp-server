#!/usr/bin/env node
import { IscMcpServer } from "./IscMcpServer.js";
import type { IscMcpServerConfig } from "./IscMcpServerConfig.js";
import { DefaultIscTenantManager } from "./DefaultIscTenantManager.js";

const DEFAULT_PORT = 3000

export async function runCLI(): Promise<void> {
  const args = process.argv.slice(2);
  const mode = args[0] || "stdio";
  const port = args[1] !== undefined ? parseInt(args[1]) || DEFAULT_PORT : DEFAULT_PORT;


  const config: IscMcpServerConfig = {
    mode: mode === "stdio" ? "stdio" : "http",
    port,
    iscTenantManager: new DefaultIscTenantManager()
  }

  const server = new IscMcpServer(config)
  await server.registerTools()
  await server.start()

}

runCLI().catch((error) => {
  console.error("Fatal error in runCLI():", error);
  console.error("Usage: node server.js [stdio|http] [port]");
  process.exit(1);
});