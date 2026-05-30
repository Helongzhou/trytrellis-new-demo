import { Inject, Injectable } from "@nestjs/common";
import type { HealthResponse } from "@trytrellis-demo/contracts-mcn";
import { type Database, pingDatabase } from "@trytrellis-demo/database";
import { DATABASE } from "../infrastructure/infrastructure.module";

@Injectable()
export class HealthService {
	constructor(@Inject(DATABASE) private readonly db: Database | null) {}

	async check(): Promise<HealthResponse> {
		const checks = await this.checkDatabase();
		const dbOk = checks.database === "ok" || checks.database === "skipped";

		return {
			success: dbOk,
			reason: dbOk ? "MCN API is healthy" : "MCN API: database unreachable",
			service: "mcn",
			checks,
		};
	}

	private async checkDatabase(): Promise<
		NonNullable<HealthResponse["checks"]>
	> {
		if (!this.db) {
			return { database: "skipped" };
		}
		const ok = await pingDatabase(this.db);
		return { database: ok ? "ok" : "error" };
	}
}
