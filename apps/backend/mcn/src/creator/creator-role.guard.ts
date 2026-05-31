import {
	type CanActivate,
	type ExecutionContext,
	ForbiddenException,
	Injectable,
} from "@nestjs/common";
import { assertProduct, assertRole } from "@trytrellis-demo/auth";
import type { AuthenticatedRequest } from "@trytrellis-demo/nest-common";

@Injectable()
export class CreatorRoleGuard implements CanActivate {
	canActivate(context: ExecutionContext): boolean {
		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		const user = request.user;
		if (
			!user ||
			!assertProduct(user, "mcn") ||
			!assertRole(user, ["creator"])
		) {
			throw new ForbiddenException({
				message: "需要达人身份",
				code: "FORBIDDEN",
			});
		}
		return true;
	}
}
