import {
	ForbiddenException,
	Inject,
	Injectable,
	NotFoundException,
	ServiceUnavailableException,
} from "@nestjs/common";
import {
	type AuthConfig,
	createAuthConfigFromEnv,
	DEFAULT_ACCESS_TOKEN_TTL_SECONDS,
	signAccessToken,
} from "@trytrellis-demo/auth";
import type { AuthTokenResponse } from "@trytrellis-demo/contracts-mcn";
import type { Database } from "@trytrellis-demo/database";
import { mcnUsers } from "@trytrellis-demo/database/mcn";
import { AUTH_CONFIG } from "@trytrellis-demo/nest-common";
import { eq } from "drizzle-orm";
import { DATABASE } from "../infrastructure/infrastructure.module";
import {
	InvalidWechatCodeError,
	WechatApiError,
	WechatMiniService,
	WechatNotConfiguredError,
} from "./wechat-mini.service";

export const DEV_CREATOR_ID = "00000000-0000-4000-8000-000000000001";

@Injectable()
export class CreatorAuthService {
	constructor(
		@Inject(AUTH_CONFIG) private readonly authConfig: AuthConfig | null,
		@Inject(DATABASE) private readonly db: Database | null,
		private readonly wechatMini: WechatMiniService,
	) {}

	async loginWechat(code: string): Promise<AuthTokenResponse> {
		const config = this.requireAuthConfig();

		let openid: string;
		try {
			const session = await this.wechatMini.code2Session(code);
			openid = session.openid;
		} catch (error) {
			if (error instanceof WechatNotConfiguredError) {
				throw new ServiceUnavailableException({
					message: "微信 AppId 未配置",
					code: error.code,
				});
			}
			if (error instanceof InvalidWechatCodeError) {
				throw new ForbiddenException({
					message: "登录已过期，请重试",
					code: error.code,
				});
			}
			if (error instanceof WechatApiError) {
				throw new ServiceUnavailableException({
					message: "服务暂不可用",
					code: error.code,
				});
			}
			throw error;
		}

		const user = await this.findOrCreateCreatorByOpenid(openid);
		return this.issueToken(config, user.id, user.email ?? "");
	}

	async loginDev(creatorId?: string): Promise<AuthTokenResponse> {
		if (process.env.NODE_ENV === "production") {
			throw new NotFoundException();
		}

		const config = this.requireAuthConfig();
		const id = creatorId ?? DEV_CREATOR_ID;

		if (this.db) {
			const existing = await this.db
				.select()
				.from(mcnUsers)
				.where(eq(mcnUsers.id, id))
				.limit(1);

			if (existing.length === 0) {
				await this.db.insert(mcnUsers).values({
					id,
					role: "creator",
					displayName: "Dev 达人",
					email: null,
					passwordHash: null,
					wechatOpenid: null,
				});
			}
		}

		return this.issueToken(config, id, "dev-creator@local");
	}

	async getMe(userId: string): Promise<{
		id: string;
		displayName: string | null;
		role: "creator";
		createdAt: Date;
	}> {
		if (this.db) {
			const rows = await this.db
				.select()
				.from(mcnUsers)
				.where(eq(mcnUsers.id, userId))
				.limit(1);
			const user = rows[0];
			if (user && user.role === "creator") {
				return {
					id: user.id,
					displayName: user.displayName,
					role: "creator",
					createdAt: user.createdAt,
				};
			}
		}

		if (userId === DEV_CREATOR_ID) {
			return {
				id: DEV_CREATOR_ID,
				displayName: "Dev 达人",
				role: "creator",
				createdAt: new Date("2026-01-01T00:00:00.000Z"),
			};
		}

		throw new NotFoundException({ message: "达人不存在", code: "NOT_FOUND" });
	}

	private async findOrCreateCreatorByOpenid(openid: string): Promise<{
		id: string;
		email: string | null;
	}> {
		if (!this.db) {
			return { id: DEV_CREATOR_ID, email: null };
		}

		const existing = await this.db
			.select()
			.from(mcnUsers)
			.where(eq(mcnUsers.wechatOpenid, openid))
			.limit(1);

		if (existing[0]) {
			return { id: existing[0].id, email: existing[0].email };
		}

		const inserted = await this.db
			.insert(mcnUsers)
			.values({
				wechatOpenid: openid,
				role: "creator",
				displayName: "达人",
				email: null,
				passwordHash: null,
			})
			.returning({ id: mcnUsers.id, email: mcnUsers.email });

		return inserted[0];
	}

	private requireAuthConfig(): AuthConfig {
		if (this.authConfig) {
			return this.authConfig;
		}
		if (process.env.JWT_SECRET) {
			return createAuthConfigFromEnv();
		}
		throw new ServiceUnavailableException({
			message: "后端鉴权未配置",
			code: "AUTH_NOT_CONFIGURED",
		});
	}

	private async issueToken(
		config: AuthConfig,
		sub: string,
		email: string,
	): Promise<AuthTokenResponse> {
		const accessToken = await signAccessToken(
			{ sub, email, product: "mcn", role: "creator" },
			config,
		);
		return {
			accessToken,
			expiresIn:
				config.accessTokenTtlSeconds ?? DEFAULT_ACCESS_TOKEN_TTL_SECONDS,
		};
	}
}
