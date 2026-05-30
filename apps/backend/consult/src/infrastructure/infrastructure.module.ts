import { Global, Module } from "@nestjs/common";
import { createAiProviderFromEnv } from "@trytrellis-demo/ai";
import { createAuthConfigFromEnv } from "@trytrellis-demo/auth";
import {
	createConsultAuditRecorder,
	NoopAuditRecorder,
} from "@trytrellis-demo/compliance";
import { createDatabase, type Database } from "@trytrellis-demo/database";
import { AUTH_CONFIG } from "@trytrellis-demo/nest-common";

export { AUTH_CONFIG };
export const DATABASE = Symbol("DATABASE");
export const AI_PROVIDER = Symbol("AI_PROVIDER");
export const AUDIT_RECORDER = Symbol("AUDIT_RECORDER");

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
		{
			provide: AI_PROVIDER,
			useFactory: () => createAiProviderFromEnv(),
		},
		{
			provide: AUDIT_RECORDER,
			useFactory: (db: Database | null) => {
				if (!db) {
					return new NoopAuditRecorder();
				}
				return createConsultAuditRecorder(db);
			},
			inject: [DATABASE],
		},
	],
	exports: [DATABASE, AI_PROVIDER, AUDIT_RECORDER, AUTH_CONFIG],
})
export class InfrastructureModule {}
