import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password", () => {
	it("hashes and verifies a password", async () => {
		const passwordHash = await hashPassword("team-secret");
		expect(await verifyPassword("team-secret", passwordHash)).toBe(true);
		expect(await verifyPassword("wrong", passwordHash)).toBe(false);
	});
});
