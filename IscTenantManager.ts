import type { OAuthTokens } from '@modelcontextprotocol/sdk/shared/auth.js';

export interface ISCTenantInfo {
    tenantName: string
    tenantDisplayName: string
    tenantId: string
    baseUrl: string
}

export interface IscTenantManager {
    getTenants(): Promise<ISCTenantInfo[]>
    getAccessToken(tenantId: string): Promise<OAuthTokens>
}
