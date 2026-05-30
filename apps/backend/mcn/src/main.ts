import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { configureNestApp } from "@trytrellis-demo/nest-common";
import { PRODUCTS } from "@trytrellis-demo/utils";
import { AppModule } from "./app.module";

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	configureNestApp(app);
	const defaultOrigins = [
		`http://localhost:${PRODUCTS.mcn.merchantPort}`,
		`http://localhost:${PRODUCTS.mcn.creatorPort}`,
	];
	const origin = process.env.CORS_ORIGIN?.split(",") ?? defaultOrigins;
	app.enableCors({ origin });
	const port = Number(process.env.PORT ?? PRODUCTS.mcn.apiPort);
	await app.listen(port);
}

bootstrap();
