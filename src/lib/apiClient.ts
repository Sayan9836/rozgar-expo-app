import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { API_BASE_URL } from '../config/app';

// Custom error class for API errors
export class ApiError extends Error {
    status: number;
    details?: string;

    constructor(message: string, status: number, details?: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

// Mutex to prevent concurrent getTokens calls
let tokenPromise: Promise<string> | null = null;

// Get auth token (GoogleSignin auto-refreshes expired tokens)
const getAuthToken = async (): Promise<string> => {
    if (tokenPromise) {
        return tokenPromise;
    }

    tokenPromise = (async () => {
        try {
            const tokens = await GoogleSignin.getTokens();
            return tokens.idToken;
        } catch (error) {
            console.error('Failed to get auth token:', error);
            throw new ApiError('Not authenticated', 401);
        } finally {
            tokenPromise = null;
        }
    })();

    return tokenPromise;
};

// Centralized authenticated fetch
export const apiClient = async <T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });

    if (!response.ok) {
        let errorMessage = 'Request failed';
        let details: string | undefined;

        try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
            details = errorData.details;
        } catch {
            // Ignore JSON parse errors
        }

        throw new ApiError(errorMessage, response.status, details);
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
        return response.json();
    }

    return {} as T;
};

// HTTP method helpers
export const api = {
    get: <T>(endpoint: string) =>
        apiClient<T>(endpoint, { method: 'GET' }),

    post: <T>(endpoint: string, data?: unknown) =>
        apiClient<T>(endpoint, {
            method: 'POST',
            body: data ? JSON.stringify(data) : undefined,
        }),

    put: <T>(endpoint: string, data?: unknown) =>
        apiClient<T>(endpoint, {
            method: 'PUT',
            body: data ? JSON.stringify(data) : undefined,
        }),

    delete: <T>(endpoint: string) =>
        apiClient<T>(endpoint, { method: 'DELETE' }),
};
