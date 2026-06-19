import { getQueueConfig, getRedisConfig } from './env.config';


export function buildBullRootOptions() {
  const redis = getRedisConfig();
  return {
    connection: {
      host: redis.host,
      port: redis.port,
    },
  };
}


export function buildTransferJobOptions() {
  const queue = getQueueConfig();
  return {
    attempts: queue.attempts,
    backoff: { type: 'exponential' as const, delay: queue.backoffMs },
    removeOnComplete: { count: 1000 },
    removeOnFail: false,
  };
}
