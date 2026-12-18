import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Serves the OpenAPI description at /docs-json and Swagger UI at /docs. */
export function configureSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Account Management API')
    .setDescription(
      'API REST para abrir, consultar y cerrar el día de una cuenta bancaria y registrar sus movimientos. ' +
        'Todo el dinero se expresa en centavos enteros: 100 centavos equivalen a 1 unidad de la moneda ' +
        '(100 centavos = S/ 1,00 en PEN). Los errores de negocio responden 400 con ' +
        '`{ error: { code, message, details } }`; una solicitud mal escrita responde 422.',
    )
    .setVersion('1.0')
    .addTag('Account days', 'Apertura, consulta, movimientos y cierre del día de una cuenta.')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'Account Management API · Documentación',
  });
}
