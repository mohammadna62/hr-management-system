import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3001);
  const appName = configService.get('APP_NAME', 3001);
  await app.listen(port);
  console.log(`🚀 ${appName} is running on : ${port}`);
}
await bootstrap();
