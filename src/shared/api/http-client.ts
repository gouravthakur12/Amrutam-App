import { env } from '@/src/shared/config/env';
import { logger } from '@/src/shared/monitoring/logger';
import { AppError } from '@/src/shared/types/app-error';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type HttpRequestOptions = {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
};

async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new AppError('Invalid JSON response', 'PARSE_ERROR', response.status);
  }
}

function getErrorCodeByStatus(status: number) {
  if (status === 401 || status === 403) {
    return 'AUTH_ERROR' as const;
  }

  if (status >= 400 && status < 500) {
    return 'VALIDATION_ERROR' as const;
  }

  return 'UNKNOWN_ERROR' as const;
}

function createTimeoutSignal(timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    release: () => clearTimeout(timer),
  };
}

export async function httpRequest<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const timeoutMs = options.timeoutMs ?? env.requestTimeoutMs;
  const { signal, release } = createTimeoutSignal(timeoutMs);

  try {
    const response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await parseResponse(response);

    if (!response.ok) {
      throw new AppError(
        `Request failed with status ${response.status}`,
        getErrorCodeByStatus(response.status),
        response.status,
        data
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof AppError) {
      logger.warn('HTTP request failed', {
        path,
        method,
        code: error.code,
        status: error.status,
      });
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new AppError('Request timeout', 'TIMEOUT_ERROR');
    }

    throw new AppError('Network request failed', 'NETWORK_ERROR', undefined, error);
  } finally {
    release();
  }
}
