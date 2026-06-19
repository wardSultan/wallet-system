

function required(key: string): string {
  const value = process.env[key];
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optional(key: string, fallback: string): string {
  const value = process.env[key];
  return value === undefined || value === '' ? fallback : value;
}

function asInt(value: string, key: string): number {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be an integer, got "${value}"`);
  }
  return parsed;
}

function asBool(value: string): boolean {
  return value.toLowerCase() === 'true' || value === '1';
}

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  logging: boolean;
}

export interface RedisConfig {
  host: string;
  port: number;
}

export interface WalletServiceConfig {
  host: string;
  port: number;
}

export interface QueueConfig {
  name: string;
  attempts: number;
  backoffMs: number;
}

export const getDatabaseConfig = (): DatabaseConfig => ({
  host: optional('DB_HOST', '127.0.0.1'),
  port: asInt(optional('DB_PORT', '3306'), 'DB_PORT'),
  username: optional('DB_USERNAME', 'wallet'),
  password: optional('DB_PASSWORD', 'wallet_pass'),
  database: optional('DB_NAME', 'wallet'),
  synchronize: asBool(optional('DB_SYNCHRONIZE', 'true')),
  logging: asBool(optional('DB_LOGGING', 'false')),
});

export const getRedisConfig = (): RedisConfig => ({
  host: optional('REDIS_HOST', '127.0.0.1'),
  port: asInt(optional('REDIS_PORT', '6379'), 'REDIS_PORT'),
});

export const getWalletServiceConfig = (): WalletServiceConfig => ({
  host: optional('WALLET_SERVICE_HOST', '127.0.0.1'),
  port: asInt(optional('WALLET_SERVICE_PORT', '4001'), 'WALLET_SERVICE_PORT'),
});

export const getQueueConfig = (): QueueConfig => ({
  name: optional('TRANSFER_QUEUE', 'transfers'),
  attempts: asInt(optional('JOB_ATTEMPTS', '5'), 'JOB_ATTEMPTS'),
  backoffMs: asInt(optional('JOB_BACKOFF_MS', '2000'), 'JOB_BACKOFF_MS'),
});

export const getApiPort = (): number =>
  asInt(optional('API_PORT', '3000'), 'API_PORT');

export const getWalletCacheTtlSeconds = (): number =>
  asInt(optional('WALLET_CACHE_TTL_SECONDS', '30'), 'WALLET_CACHE_TTL_SECONDS');

export const getLogLevel = (): string => optional('LOG_LEVEL', 'info');

export const isProduction = (): boolean =>
  optional('NODE_ENV', 'development') === 'production';

// re-export for convenience
export { required as requiredEnv, optional as optionalEnv };
