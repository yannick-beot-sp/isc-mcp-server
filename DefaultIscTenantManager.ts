import type { ISCTenantInfo, IscTenantManager } from "./IscTenantManager.js"
import { randomUUID } from 'crypto';
import axios from "axios";
import type { OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";

/**
 * IscTenantManager based on environment variables
 * It will always return only one tenant
 */
export class DefaultIscTenantManager implements IscTenantManager {

    private _baseUrl: string
    private _clientId: string
    private _clientSecret: string
    private _tokenUrl: string
    private _tenantName: string
    private _tenantId: string

    /**
     * Constructor
     */
    constructor() {
        this._baseUrl = process.env["SAIL_BASE_URL"] ?? ""
        this._clientId = process.env["SAIL_CLIENT_ID"] ?? ""
        this._clientSecret = process.env["SAIL_CLIENT_SECRET"] ?? ""
        if ([this._baseUrl, this._clientId, this._clientSecret].some(x => x === "")) {
            throw new Error("Invalid config. SAIL_BASE_URL, SAIL_CLIENT_ID, or SAIL_CLIENT_SECRET is empty.");
        }

        const url = new URL(this._baseUrl)
        this._tenantName = url.hostname
        url.search = ""
        url.pathname = "/oauth/token"
        this._tokenUrl = url.toString()

        this._tenantId = randomUUID().replaceAll('-', '')
    }

    async getTenants(): Promise<ISCTenantInfo[]> {

        return [{
            tenantName: this._tenantName,
            tenantDisplayName: this._tenantName.split(".")[0]?.replace(/-/g, " ").replace(/_/g, " ").trim() || this._tenantName,
            tenantId: this._tenantId,
            baseUrl: this._baseUrl
        }]
    }

    async getAccessToken(tenantId: string): Promise<OAuthTokens> {
        const params = new URLSearchParams({
            // eslint-disable-next-line @typescript-eslint/naming-convention
            "grant_type": "client_credentials",
            // eslint-disable-next-line @typescript-eslint/naming-convention
            "client_id": this._clientId,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            "client_secret": this._clientSecret
        });
        const { data, status } = await axios.post(this._tokenUrl, params);
        return data
    }

}