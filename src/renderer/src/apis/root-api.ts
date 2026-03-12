import { errorToast } from "@/lib/toast";
import { useUserStore } from "@/stores/useUserStore";
import axios from "axios";
import type { AxiosResponse, AxiosError, AxiosRequestConfig } from "axios";


export interface IDataResponse<T = unknown> {
    status?: boolean;
    data?: T;
    messageObject?: {
        code?: string;
        language?: string;
        message?: string;
        messageDetail?: string;
        messageType?: string;
    }
}

// Custom error class that extends Error
export class ApiError extends Error {
    statusCode?: number;
    responseData?: unknown;
    originalError?: Error;

    constructor(message: string, statusCode?: number, responseData?: unknown, originalError?: Error) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.responseData = responseData;
        this.originalError = originalError;

        Object.setPrototypeOf(this, ApiError.prototype);
    }
}

interface IRootApiOptions {
    withToken?: boolean;
    isFile?: boolean;
    withToastError?: boolean;
    isFullResponse?: boolean;
}

async function rootApi<T = undefined>(
    config: AxiosRequestConfig,
    options?: IRootApiOptions,
): Promise<IDataResponse<T>> {
    const defaultOptions = {
        withToken: true,
        displayError: true,
        withToastError: true,
        ...options,
    };

    const apiClient = axios.create({
        headers: {
            "Content-Type": options?.isFile ? "multipart/form-data" : "application/json",
        },
        baseURL: import.meta.env.VITE_API_URL,
        timeout: 30000,
    });

    if (defaultOptions.withToken) {
        const user = useUserStore.getState().user;
        const initToken = user?.accessToken;

        if (initToken) {
            apiClient.defaults.headers.common.Authorization = `Bearer ${initToken}`;
        }
    }

    try {
        const response: AxiosResponse<IDataResponse<T>> = await apiClient.request({
            ...config,
        });

        if(options?.isFullResponse) {
            return response.data
        }

        if (!response.data.status) {
            if (defaultOptions.withToastError) {
                const errorMess =
                    (response.data.messageObject?.messageDetail && response.data.messageObject.messageDetail.length > 0) ? response.data.messageObject.messageDetail
                        : (response.data.messageObject?.message && response.data.messageObject.message.length > 0) ? response.data.messageObject.message
                            : "Có lỗi xảy ra"

                errorToast(errorMess)
            }
            throw new ApiError(
                response.data.messageObject?.message || 'Có lỗi xảy ra',
                400,
                response.data
            );
        }

        return response.data;
    } catch (error) {
        // Handle network errors

        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError<IDataResponse<T>>;

            // if (axiosError.code === "ERR_NETWORK") {
            //     localStorage.clear();
            //     window.location.href = "/sign-in";
            //     throw new ApiError('Network error', 0, null, axiosError);
            // }

            // Create a proper error object with all necessary information
            throw new ApiError(
                axiosError.response?.data.messageObject?.message || axiosError.message || 'API Error',
                axiosError.response?.status,
                axiosError.response?.data,
                axiosError
            );
        }

        // For non-axios errors, re-throw with better context
        throw new ApiError(
            error instanceof Error ? error.message : 'Unknown error',
            0,
            null,
            error instanceof Error ? error : new Error(String(error))
        );
    }
}

export default rootApi;
