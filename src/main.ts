
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3001);
  const appName = configService.get('APP_NAME', 'HR Management API');

  //* Set Global API Prefix
  app.setGlobalPrefix('api/v1');

  //* Enable CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  //* Enable Global Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  //* Enable Response Transformation Interceptor
  app.useGlobalInterceptors(
    new TransformResponseInterceptor(),
  );

  // Manager Swagger
  const managerConfig = new DocumentBuilder()
    .setTitle('HR Management API')
    .setDescription(
      'API endpoints for managers to manage departments, employees, and HR operations.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const managerDocument = SwaggerModule.createDocument(
    app,
    managerConfig,
    {
      include: [AppModule],
      deepScanRoutes: true,
    },
  );

  if (managerDocument.paths) {
    Object.keys(managerDocument.paths).forEach((path) => {
      if (
        !path.includes('/manager') &&
        !path.includes('/auth') &&
        !path.includes('/uploads')
      ) {
        delete managerDocument.paths[path];
      }
    });
  }

  SwaggerModule.setup(
    'api/v1/manager/docs',
    app,
    managerDocument,
  );

  // Employee Swagger
  const employeeConfig = new DocumentBuilder()
    .setTitle('HR API - Employee Routes')
    .setDescription(
      'These endpoints are designed for employees and will be used in the employee panel.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const employeeDocument = SwaggerModule.createDocument(
    app,
    employeeConfig,
    {
      include: [AppModule],
      deepScanRoutes: true,
    },
  );

  if (employeeDocument.paths) {
    Object.keys(employeeDocument.paths).forEach((path) => {
      if (
        !path.includes('/employee') &&
        !path.includes('/manager/attendances') &&
        !path.includes('/auth') &&
        !path.includes('/uploads')
      ) {
        delete employeeDocument.paths[path];
      }
    });
  }

  SwaggerModule.setup(
    'api/v1/employee/docs',
    app,
    employeeDocument,
  );

  await app.listen(port);

  console.log(`${appName} is running on port ${port}`);
}

await bootstrap();
