import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { configureNestApp } from "@trytrellis-demo/nest-common";
import { PRODUCTS } from "@trytrellis-demo/utils";
import { AppModule } from "./app.module";

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	configureNestApp(app);
	const origin =
		process.env.CORS_ORIGIN ?? `http://localhost:${PRODUCTS.consult.webPort}`;
	app.enableCors({ origin });
	const port = Number(process.env.PORT ?? PRODUCTS.consult.apiPort);
	await app.listen(port);
}

bootstrap();
