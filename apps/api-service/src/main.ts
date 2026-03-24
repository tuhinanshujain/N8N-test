import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { appConfig } from "./config";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor";
import { RequestContextInterceptor } from "./common/interceptors/request-context.interceptor";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { BlockchainQueueService } from "./common/blockchain/blockchain-queue.service";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix(appConfig.globalPrefix, { exclude: ["health", "graphql"] });
  app.enableCors({
    origin: appConfig.corsOrigins,
    credentials: true,
    allowedHeaders: [
      "Authorization",
      "Content-Type",
      "Accept",
      "x-branch-id",
      "x-tenant-id",
      "X-Branch-Id",
      "X-Tenant-Id",
    ],
  });
  app.set("trust proxy", 1);

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    app.get(RequestContextInterceptor) // Add request context interceptor
  );

  // Setup Bull Board for queue monitoring
  const blockchainQueueService = app.get(BlockchainQueueService);
  const serverAdapter = new ExpressAdapter();
  serverAdapter.setBasePath("/admin/queues");

  createBullBoard({
    queues: [new BullMQAdapter(blockchainQueueService.queue)],
    serverAdapter,
  });

  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.use("/admin/queues", serverAdapter.getRouter());
  console.log("[Bull Board] Queue dashboard available at /admin/queues");

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Travnet API")
    .setDescription("Travnet backend service")
    .setVersion("1.0")
    .addBearerAuth()
    .addTag('email', 'Email service endpoints for sending emails and managing templates')
    .addTag('admin', 'Admin module endpoints')
    .addTag('superadmin', 'Superadmin module endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document);

  await app.listen(appConfig.port);
  console.log(`[Nest] API listening on port ${appConfig.port}`);
}

bootstrap();
