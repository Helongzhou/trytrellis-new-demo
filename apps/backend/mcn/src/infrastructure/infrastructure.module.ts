import { Global, Module } from "@nestjs/common";
import { createAuthConfigFromEnv } from "@trytrellis-demo/auth";
import { createDatabase, type Database } from "@trytrellis-demo/database";

export const DATABASE = Symbol("DATABASE");
export const AUTH_CONFIG = Symbol("AUTH_CONFIG");

@Global()
@Module({
	providers: [
		{
			provide: AUTH_CONFIG,
			useFactory: () => {
				if (!process.env.JWT_SECRET) {
					return null;
				}
				return createAuthConfigFromEnv();
			},
		},
		{
			provide: DATABASE,
			useFactory: (): Database | null => {
				const url = process.env.DATABASE_URL;
				if (!url) {
					return null;
				}
				return createDatabase(url);
			},
		},
	],
	exports: [DATABASE, AUTH_CONFIG],
})
export class InfrastructureModule {}
