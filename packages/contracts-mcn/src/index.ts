/**
 * MCN API 契约层 — 共享 Schema 从 @trytrellis-demo/shared re-export。
 */

export {
	type HealthChecks,
	type HealthResponse,
	healthChecksSchema,
	healthResponseSchema,
	type UserRole,
	userRoleSchema,
} from "@trytrellis-demo/shared";
export {
	type ApiError,
	type AuthTokenResponse,
	apiErrorSchema,
	authTokenResponseSchema,
	type CreatorMeResponse,
	creatorMeResponseSchema,
	type DevLoginRequest,
	devLoginRequestSchema,
	type WechatLoginRequest,
	wechatLoginRequestSchema,
} from "./creator-auth";
