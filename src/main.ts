import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap() {
  // bodyParser must be disabled so Better Auth can read raw request bodies.
  // @thallesp/nestjs-better-auth registers its own body parser for the rest of
  // the app, so other controllers still receive parsed JSON.
  const app = await NestFactory.create(AppModule, { bodyParser: false });

  // Validate every incoming DTO. Failures become a BadRequestException whose
  // body is a flat array of { property, message } — one entry per invalid
  // field, with that field's constraint messages joined.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties not declared on the DTO
      transform: true, // coerce payloads into DTO instances (and primitive types)
      exceptionFactory: (errors: ValidationError[]) =>
        new BadRequestException(
          errors.map((error) => ({
            property: error.property,
            message: Object.values(error.constraints ?? {}).join(', '),
          })),
        ),
    }),
  );

  // Wrap every successful response in { statusCode, message, data }.
  app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
