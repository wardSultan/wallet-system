import type {
  ApiErrorBody,
  Transaction,
  TransferAccepted,
  Wallet,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

/**
 * Error thrown for any non-2xx API response. Carries the parsed error envelope
 * so the UI can show the server's `message`/`code` and branch on `status`.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, body: ApiErrorBody | null, fallback: string) {
    const message = body ? normaliseMessage(body.message) : fallback;
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code;
  }
}

function normaliseMessage(message: string | string[]): string {
  return Array.isArray(message) ? message.join(', ') : message;
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  headers?: Record<string, string>;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    // Network/CORS failure — the API is unreachable.
    throw new ApiError(0, null, `Cannot reach the API at ${API_URL}. Is it running?`);
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(response.status, body, `Request failed (${response.status})`);
  }

  // 204 / empty body safety.
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Typed wallet system API surface. The single place that knows endpoint shapes. */
export const walletApi = {
  apiUrl: API_URL,

  health(): Promise<{ status: string }> {
    return request<{ status: string }>('/health');
  },

  createWallet(userId: string): Promise<Wallet> {
    return request<Wallet>('/wallet', { method: 'POST', body: { userId } });
  },

  getWallet(userId: string): Promise<Wallet> {
    return request<Wallet>(`/wallet/${encodeURIComponent(userId)}`);
  },

  transfer(
    input: { fromUserId: string; toUserId: string; amount: number },
    idempotencyKey?: string,
  ): Promise<TransferAccepted> {
    return request<TransferAccepted>('/transfer', {
      method: 'POST',
      body: input,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },

  getTransaction(id: string): Promise<Transaction> {
    return request<Transaction>(`/transaction/${encodeURIComponent(id)}`);
  },
};
