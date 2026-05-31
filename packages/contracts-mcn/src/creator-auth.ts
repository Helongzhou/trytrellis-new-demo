import { z } from "zod";

export const wechatLoginRequestSchema = z.object({
	code: z.string().min(1, "code 不能为空"),
});

export const devLoginRequestSchema = z.object({
	creatorId: z.string().uuid().optional(),
});

export const authTokenResponseSchema = z.object({
	accessToken: z.string(),
	expiresIn: z.number().int().positive(),
});

export const creatorMeResponseSchema = z.object({
	id: z.string().uuid(),
	displayName: z.string().nullable(),
	role: z.literal("creator"),
	createdAt: z.string().datetime(),
});

export const apiErrorSchema = z.object({
	message: z.string(),
	code: z.string().optional(),
});

export type WechatLoginRequest = z.infer<typeof wechatLoginRequestSchema>;
export type DevLoginRequest = z.infer<typeof devLoginRequestSchema>;
export type AuthTokenResponse = z.infer<typeof authTokenResponseSchema>;
export type CreatorMeResponse = z.infer<typeof creatorMeResponseSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
