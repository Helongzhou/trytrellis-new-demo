import { type INestApplication, ValidationPipe } from "@nestjs/common";

import { ApiExceptionFilter } from "./api-exception.filter";

/** 全 Nest 后端统一的横切配置（consult / mcn 共用） */
export function configureNestApp(app: INestApplication): void {
	app.useGlobalFilters(new ApiExceptionFilter());
	app.useGlobalPipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
		}),
	);
}
