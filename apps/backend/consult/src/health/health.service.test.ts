import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DATABASE } from "../infrastructure/infrastructure.module";
import { HealthService } from "./health.service";

describe("HealthService", () => {
	let service: HealthService;

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({
			providers: [HealthService, { provide: DATABASE, useValue: null }],
		}).compile();

		service = moduleRef.get(HealthService);
	});

	afterAll(async () => {
		// module cleanup not required for this unit scope
	});

	it("returns healthy consult status when database is not configured", async () => {
		const result = await service.check();

		expect(result).toMatchObject({
			success: true,
			service: "consult",
			checks: { database: "skipped" },
		});
		expect(typeof result.reason).toBe("string");
	});
});
