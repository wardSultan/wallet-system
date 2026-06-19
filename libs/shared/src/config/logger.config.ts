import { getLogLevel, isProduction } from './env.config';


export function buildLoggerOptions(service: string) {
  const production = isProduction();
  return {
    pinoHttp: {
      level: getLogLevel(),
      base: { service },
      redact: ['req.headers.authorization', 'req.headers.cookie'],
      autoLogging: true,
      transport: production
        ? undefined
        : {
            target: 'pino-pretty',
            options: { singleLine: true, colorize: true, translateTime: 'SYS:standard' },
          },
    },
  };
}
