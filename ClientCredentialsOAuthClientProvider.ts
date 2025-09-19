import type { OAuthClientProvider } from "@modelcontextprotocol/sdk/client/auth.js";
import type { OAuthClientInformationFull, OAuthTokens, OAuthClientMetadata, OAuthClientInformation } from "@modelcontextprotocol/sdk/shared/auth.js";
import axios from "axios";

export class ClientCredentialsOAuthClientProvider implements OAuthClientProvider {
    private _clientInformation?: OAuthClientInformationFull;
    private _tokens?: OAuthTokens;
    private _codeVerifier?: string;

    constructor(
        private readonly _clientInfo: OAuthClientInformation,
        private readonly _tokenUrl: string
    ) {
    }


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
            const params = new URLSearchParams({
                // eslint-disable-next-line @typescript-eslint/naming-convention
                "grant_type": "client_credentials",
                // eslint-disable-next-line @typescript-eslint/naming-convention
                "client_id": this._clientInfo.client_id,
                // eslint-disable-next-line @typescript-eslint/naming-convention
                "client_secret": this._clientInfo.client_secret!,
            });
            const { data, status } = await axios.post(this._tokenUrl, params);
            this._tokens = data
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