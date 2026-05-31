import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Inject,
	Post,
	Req,
	UseGuards,
} from "@nestjs/common";
import {
	assertProduct,
	assertRole,
	type JwtPayload,
} from "@trytrellis-demo/auth";
import {
	devLoginRequestSchema,
	wechatLoginRequestSchema,
} from "@trytrellis-demo/contracts-mcn";
import {
	type AuthenticatedRequest,
	JwtAuthGuard,
} from "@trytrellis-demo/nest-common";
import { CreatorAuthService } from "./creator-auth.service";
import { CreatorRoleGuard } from "./creator-role.guard";

@Controller("creator")
export class CreatorController {
	constructor(
		@Inject(CreatorAuthService)
		private readonly creatorAuth: CreatorAuthService,
	) {}

	@Post("auth/wechat")
	loginWechat(@Body() body: unknown) {
		const parsed = wechatLoginRequestSchema.safeParse(body);
		if (!parsed.success) {
			throw new BadRequestException({
				message: "请求参数校验失败",
				code: "VALIDATION_ERROR",
			});
		}
		return this.creatorAuth.loginWechat(parsed.data.code);
	}

	@Post("auth/dev")
	loginDev(@Body() body: unknown) {
		const parsed = devLoginRequestSchema.safeParse(body ?? {});
		if (!parsed.success) {
			throw new BadRequestException({
				message: "请求参数校验失败",
				code: "VALIDATION_ERROR",
			});
		}
		return this.creatorAuth.loginDev(parsed.data.creatorId);
	}

	@Get("me")
	@UseGuards(JwtAuthGuard, CreatorRoleGuard)
	async me(@Req() req: AuthenticatedRequest) {
		const user = req.user as JwtPayload;
		if (!assertProduct(user, "mcn") || !assertRole(user, ["creator"])) {
			throw new BadRequestException({
				message: "非达人账号",
				code: "FORBIDDEN",
			});
		}
		const profile = await this.creatorAuth.getMe(user.sub);
		return {
			id: profile.id,
			displayName: profile.displayName,
			role: profile.role,
			createdAt: profile.createdAt.toISOString(),
		};
	}
}
