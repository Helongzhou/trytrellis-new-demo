import { describe, expect, it } from "vitest";
import { signAccessToken, verifyAccessToken } from "./jwt";

describe("jwt", () => {
	const config = { jwtSecret: "test-jwt-secret-for-ci" };

	it("signs and verifies access token", async () => {
		const token = await signAccessToken(
			{ sub: "user-1", email: "dev@example.com", product: "consult" },
			config,
		);
		const payload = await verifyAccessToken(token, config);
		expect(payload).toMatchObject({
			sub: "user-1",
			email: "dev@example.com",
			product: "consult",
		});
	});

	it("returns null for invalid token", async () => {
		expect(await verifyAccessToken("not-a-jwt", config)).toBeNull();
	});
});
