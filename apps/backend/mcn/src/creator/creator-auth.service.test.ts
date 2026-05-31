import type { AuthConfig } from "@trytrellis-demo/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CreatorAuthService, DEV_CREATOR_ID } from "./creator-auth.service";
import { WechatMiniService } from "./wechat-mini.service";

describe("CreatorAuthService", () => {
	const authConfig: AuthConfig = { jwtSecret: "test-secret-key-32chars-min!!" };
	let wechatMini: WechatMiniService;
	let service: CreatorAuthService;

	beforeEach(() => {
		wechatMini = new WechatMiniService();
		vi.spyOn(wechatMini, "code2Session").mockResolvedValue({
			openid: "openid_test_123",
		});
		service = new CreatorAuthService(authConfig, null, wechatMini);
		process.env.NODE_ENV = "development";
	});

	it("issues JWT on wechat login without database", async () => {
		const result = await service.loginWechat("mock_code");
		expect(result.accessToken).toBeTruthy();
		expect(result.expiresIn).toBeGreaterThan(0);
	});

	it("issues JWT on dev login", async () => {
		const result = await service.loginDev();
		expect(result.accessToken).toBeTruthy();
	});

	it("returns dev creator profile without database", async () => {
		const profile = await service.getMe(DEV_CREATOR_ID);
		expect(profile.role).toBe("creator");
		expect(profile.displayName).toBe("Dev 达人");
	});
});
