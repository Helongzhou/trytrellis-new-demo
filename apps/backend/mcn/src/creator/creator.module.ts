import { Module } from "@nestjs/common";
import { CreatorController } from "./creator.controller";
import { CreatorAuthService } from "./creator-auth.service";
import { CreatorRoleGuard } from "./creator-role.guard";
import { WechatMiniService } from "./wechat-mini.service";

@Module({
	controllers: [CreatorController],
	providers: [CreatorAuthService, WechatMiniService, CreatorRoleGuard],
})
export class CreatorModule {}
