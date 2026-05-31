import { describe, expect, it } from "vitest";
import {
	authTokenResponseSchema,
	creatorMeResponseSchema,
	wechatLoginRequestSchema,
} from "./creator-auth";

describe("creator-auth schemas", () => {
	it("parses wechat login request", () => {
		const parsed = wechatLoginRequestSchema.parse({ code: "abc123" });
		expect(parsed.code).toBe("abc123");
	});

	it("parses auth token response", () => {
		const parsed = authTokenResponseSchema.parse({
			accessToken: "jwt",
			expiresIn: 604800,
		});
		expect(parsed.expiresIn).toBe(604800);
	});

	it("parses creator me response", () => {
		const parsed = creatorMeResponseSchema.parse({
			id: "00000000-0000-4000-8000-000000000001",
			displayName: "达人",
			role: "creator",
			createdAt: "2026-05-30T00:00:00.000Z",
		});
		expect(parsed.role).toBe("creator");
	});
});
