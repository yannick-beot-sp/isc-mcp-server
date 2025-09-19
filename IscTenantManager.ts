export interface ISCTenantInfo {
    clientId: string
    clientSecret: string
    baseUrl: string,
    tokenUrl: string
    tenantName: string
    tenantDisplayName: string
}

export interface IscTenantManager {
    getTenants(): Promise<ISCTenantInfo[]>
}

/**
 * IscTenantManager based on the configuration of the CLI
 * It can relies on the configuration file or on environment variables
 * It will always return only one tenant
 */
export class DefaultIscTenantManager implements IscTenantManager {
    async getTenants(): Promise<ISCTenantInfo[]> {


        const baseUrl = process.env["SAIL_BASE_URL"] ?? ""
        const clientId = process.env["SAIL_CLIENT_ID"] ?? ""
        const clientSecret = process.env["SAIL_CLIENT_SECRET"] ?? ""

        if ([baseUrl, clientId, clientSecret].some(x => x === "")) {
            throw new Error("Invalid config. SAIL_BASE_URL, SAIL_CLIENT_ID, or SAIL_CLIENT_SECRET is empty.");
        }
        const url = new URL(baseUrl)
        const tenantName = url.hostname
        url.search = ""
        url.pathname = "/oauth/token"
        const tokenUrl = url.toString()

        return [{
            clientId,
            clientSecret,
            baseUrl,
            tokenUrl,
            tenantName,
            tenantDisplayName: tenantName.split(".")[0]?.replace(/-/g, " ").replace(/_/g, " ").trim() || tenantName
        }]
    }

}