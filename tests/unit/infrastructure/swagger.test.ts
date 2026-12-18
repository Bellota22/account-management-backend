import { AppModule } from '../../../src/app.module.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

interface Operation {
  summary?: string;
  responses?: Record<string, unknown>;
}

interface OpenApiDocument {
  openapi: string;
  info: { title: string; description: string };
  paths: Record<string, Record<string, Operation>>;
  components: { schemas: Record<string, unknown> };
}

describe('OpenAPI documentation', () => {
  let app: INestApplication;
  const httpServer = () => app.getHttpServer() as Parameters<typeof request>[0];

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('documents every endpoint and its request and response models', async () => {
    const response = await request(httpServer()).get('/docs-json').expect(200);
    const document = response.body as OpenApiDocument;

    expect(document.openapi).toMatch(/^3\./);
    expect(document.info.title).toBe('Account Management API');
    expect(document.info.description).toContain('centavos enteros');
    expect(Object.keys(document.paths).sort()).toEqual([
      '/v1/account-days',
      '/v1/account-days/{accountNumber}/{date}',
      '/v1/account-days/{accountNumber}/{date}/closings',
      '/v1/account-days/{accountNumber}/{date}/movements',
    ]);
    expect(document.paths['/v1/account-days']).toHaveProperty(
      'post.summary',
      'Abrir el día de una cuenta',
    );
    expect(document.paths['/v1/account-days/{accountNumber}/{date}']).toHaveProperty(
      'get.responses.200',
    );
    expect(document.paths['/v1/account-days/{accountNumber}/{date}/movements']).toHaveProperty(
      'post.responses.201',
    );
    expect(document.paths['/v1/account-days/{accountNumber}/{date}/closings']).toHaveProperty(
      'post.responses.201',
    );
    expect(Object.keys(document.components.schemas)).toEqual(
      expect.arrayContaining([
        'OpenAccountDayRequestDto',
        'AddMovementRequestDto',
        'CloseAccountDayRequestDto',
        'AccountDayDto',
        'ErrorResponseDto',
      ]),
    );
  });

  it('serves the Swagger UI', async () => {
    const response = await request(httpServer()).get('/docs').expect(200);
    expect(response.text).toContain('Account Management API · Documentación');
    expect(response.text).toContain('swagger-ui.css');
  });
});
