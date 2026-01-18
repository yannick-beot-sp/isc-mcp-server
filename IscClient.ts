import type { ISCTenantInfo, IscTenantManager } from "./IscTenantManager.js"
import axios, { AxiosError, isAxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import FormData from "form-data";
import type { Readable } from "stream";

/**
 * Branding object from SailPoint API
 */
export interface Branding {
    name: string;
    productName: string;
    actionButtonColor: string;
    activeLinkColor: string;
    navigationColor: string;
    emailFromAddress: string;
    loginInformationalMessage: string;
    fileStandard?: string;
}

/**
 * Branding update parameters for multipart/form-data
 */
export interface BrandingUpdateParams {
    productName: string;
    actionButtonColor: string;
    activeLinkColor: string;
    navigationColor: string;
    emailFromAddress: string;
    loginInformationalMessage: string;
    fileStandard: Buffer | Readable | undefined;
}

/**
 * Client for SailPoint Identity Security Cloud API
 */
export class IscClient {
    private tenantManager: IscTenantManager;
    private tenantInfo: ISCTenantInfo;
    private axiosInstance: AxiosInstance;

    constructor(tenantManager: IscTenantManager, tenantInfo: ISCTenantInfo) {
        this.tenantManager = tenantManager;
        this.tenantInfo = tenantInfo;

        const instance = axios.create({
            baseURL: tenantInfo.baseUrl
        });

        // Add interceptor to automatically add authorization header
        instance.interceptors.request.use(async (config) => {
            const tokens = await this.tenantManager.getAccessToken(this.tenantInfo.tenantId);
            config.headers.Authorization = `Bearer ${tokens.access_token}`;
            return config;
        })

        instance.interceptors.request.use(
            onRequest)
        instance.interceptors.response.use(
            onResponse,
            (error) => {
                return onErrorResponse(error, instance)
            }
        )

        this.axiosInstance = instance
    }

    /**
     * Get branding configuration
     * https://developer.sailpoint.com/docs/api/v2025/get-branding/
     */
    async getBranding(name: string = "default"): Promise<Branding> {
        const response = await this.axiosInstance.get<Branding>(`/v2025/brandings/${name}`);
        return response.data;
    }

    /**
     * Update branding configuration
     * https://developer.sailpoint.com/docs/api/v2025/set-branding-item/
     *
     * @param params - Branding update parameters (all fields required)
     * @param name - Name of the branding item (default: "default")
     */
    async updateBranding(params: BrandingUpdateParams, name: string = "default"): Promise<Branding> {
        const formData = new FormData();

        formData.append('name', name);
        formData.append('productName', params.productName);
        formData.append('actionButtonColor', params.actionButtonColor);
        formData.append('activeLinkColor', params.activeLinkColor);
        formData.append('navigationColor', params.navigationColor);
        formData.append('emailFromAddress', params.emailFromAddress ?? '');
        formData.append('loginInformationalMessage', params.loginInformationalMessage?? '');

        if (params.fileStandard) {
            formData.append('fileStandard', params.fileStandard, {
                filename: 'logo.png',
                contentType: 'image/png'
            });
        } else {
            formData.append('fileStandard', undefined);
        }

        const response = await this.axiosInstance.put<Branding>(
            `/v2025/brandings/${name}`,
            formData
        );
        return response.data;
    }
}


const onRequest = (request: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {

    const method = request.method?.toUpperCase();
    const url = request.url;
    const body = typeof request.data === 'object' ? JSON.stringify(request.data) : request.data;
    console.log(`REQUEST: ${method} ${url} ${body}`);
    return request;
};

const onResponse = (response: AxiosResponse): AxiosResponse => {

    const status = response.status;
    const body = typeof response.data === 'object' ? JSON.stringify(response.data) : response.data;
    console.log(`RESPONSE: ${status} ${body}`);
    return response;
};


const onErrorResponse = async (error: AxiosError | Error, instance: AxiosInstance) => {

    let errorMessage = '';
    if (isAxiosError(error)) {
        const { message } = error;
        const { method, url } = error.config as AxiosRequestConfig;
        const { statusText, status, data } = error.response as AxiosResponse ?? {};

        console.error(
            `[ISCClient] ${method?.toUpperCase()} ${url} | Error ${error.code} ${status} ${message} | ${JSON.stringify(data)}`, error
        );

        if (typeof data !== 'undefined' && typeof data === 'object' && data !== null) {
            if ('error' in data) {
                errorMessage = data.error;
                if ("error_description" in data) {
                    errorMessage += `: ${data.error_description}`;
                }
            } else if ('message' in data) {
                errorMessage = data.message;
            } else if ('causes' in data && data.causes.length > 0) {
                errorMessage = data.causes[0].text;
            } else if ('messages' in data) {
                errorMessage = data.messages[0].text;
            } else if ('formatted_msg' in data) {
                errorMessage = data.formatted_msg;
            } else if ('errorMessage' in data) {
                errorMessage = data.errorMessage;
            } else if ('detailMessage' in data) {
                errorMessage = data.detailMessage;
            }
        }
        if (!errorMessage) {
            errorMessage = message;
        }

    } else {
        // @ts-ignore
        const caller = (new Error()).stack?.split("\n")[2].trim().split(" ")[1];
        console.error(`[ISCClient] ${caller?.toUpperCase()} ${error.message}`, error);
        errorMessage = error.message;
    }
    return Promise.reject(new Error(errorMessage));
}
