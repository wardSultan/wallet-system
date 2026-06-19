import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';


export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Wallet System API')
    .setDescription(
      'Microservices wallet system — create wallets and transfer funds ' +
        'asynchronously via a BullMQ queue with concurrency-safe, ' +
        'pessimistically-locked balance updates.\n\n' +
        '**Flow:** `POST /transfer` returns `202 processing` immediately; a worker ' +
        'processes the transfer under a DB row lock; poll `GET /transaction/:id` for ' +
        'the final status. Send an optional `Idempotency-Key` header to make ' +
        'retries safe.',
    )
    .setVersion('1.0.0')
    .addServer('http://localhost:3000', 'Local')
    .addTag('Wallet', 'Create wallets and read balances')
    .addTag('Transfer', 'Request asynchronous fund transfers')
    .addTag('Transaction', 'Inspect transfer status and outcome')
    .addTag('Health', 'Liveness probe')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  const uiOptions = {
    swaggerOptions: {
      persistAuthorization: true,
      tryItOutEnabled: true,
      displayRequestDuration: true,
    },
    customSiteTitle: 'Wallet System API — Swagger',
  };

  SwaggerModule.setup('swagger', app, document, uiOptions);
  SwaggerModule.setup('api-docs', app, document, uiOptions);
}
