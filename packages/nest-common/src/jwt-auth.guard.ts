import {
	type CanActivate,
	type ExecutionContext,
	Inject,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import type { AuthConfig, JwtPayload } from "@trytrellis-demo/auth";
import { extractBearerToken, verifyAccessToken } from "@trytrellis-demo/auth";

/** Nest DI token — register AuthConfig in InfrastructureModule */
export const AUTH_CONFIG = Symbol("AUTH_CONFIG");

export type AuthenticatedRequest = {
	user?: JwtPayload;
	headers: { authorization?: string };
};

/**
 * 样例 JWT Guard：解析 Bearer token 并写入 `request.user`。
 * 未配置 AUTH_CONFIG 时放行（本地 dev）；生产务必注入 AUTH_CONFIG。
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(
		@Inject(AUTH_CONFIG) private readonly authConfig: AuthConfig | null,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		if (!this.authConfig) {
			return true;
		}

		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		const token = extractBearerToken(request.headers.authorization);
		if (!token) {
			throw new UnauthorizedException("缺少 Authorization Bearer token");
		}

		try {
			const payload = await verifyAccessToken(token, this.authConfig);
			if (!payload) {
				throw new UnauthorizedException("无效或已过期的 token");
			}
			request.user = payload;
			return true;
		} catch (error) {
			if (error instanceof UnauthorizedException) {
				throw error;
			}
			throw new UnauthorizedException("无效或已过期的 token");
		}
	}
}
