import type { OAuthClientProvider } from "@modelcontextprotocol/sdk/client/auth.js";
import type { OAuthClientInformationFull, OAuthTokens, OAuthClientMetadata, OAuthClientInformation } from "@modelcontextprotocol/sdk/shared/auth.js";
import type { IscTenantManager } from "./IscTenantManager.js";


export class ClientCredentialsOAuthClientProvider implements OAuthClientProvider {
    private _clientInformation?: OAuthClientInformationFull;
    private _tokens?: OAuthTokens;
    private _codeVerifier?: string;

    constructor(
        private readonly _tenantManager: IscTenantManager,
        private readonly _tenantId: string
    ) { }


    get redirectUrl(): string | URL {
        return ""
    }

    get clientMetadata(): OAuthClientMetadata {
        return {
            redirect_uris: []
        };
    }

    clientInformation(): OAuthClientInformation | undefined {
        return this._clientInformation;
    }

    saveClientInformation(clientInformation: OAuthClientInformationFull): void {
        this._clientInformation = clientInformation;
    }

    async tokens(): Promise<OAuthTokens | undefined> {
        if (this._tokens === undefined) {
            this._tokens = await this._tenantManager.getAccessToken(this._tenantId)
        }

        return this._tokens;
    }

    saveTokens(tokens: OAuthTokens): void {
        this._tokens = tokens;
    }

    redirectToAuthorization(authorizationUrl: URL): void {

    }

    saveCodeVerifier(codeVerifier: string): void {
        this._codeVerifier = codeVerifier;
    }

    codeVerifier(): string {
        if (!this._codeVerifier) {
            throw new Error('No code verifier saved');
        }
        return this._codeVerifier;
    }
}