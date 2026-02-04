const API_BASE_URL = 'https://drama-queen-api.vercel.app/api';
const REQUEST_TIMEOUT = 10000; // 10 seconds

export class ApiError extends Error {
    constructor(
        message: string,
        public status?: number,
        public data?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export async function fetchApi<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            signal: controller.signal,
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers,
            },
        });

        clearTimeout(timeout);

        if (!response.ok) {
            throw new ApiError(
                `API request failed: ${response.statusText}`,
                response.status
            );
        }

        const data = await response.json();
        return data as T;
    } catch (error) {
        clearTimeout(timeout);

        if (error instanceof ApiError) {
            throw error;
        }

        if (error instanceof Error) {
            if (error.name === 'AbortError') {
                throw new ApiError('Request timeout');
            }
            throw new ApiError(error.message);
        }

        throw new ApiError('Unknown error occurred');
    }
}
