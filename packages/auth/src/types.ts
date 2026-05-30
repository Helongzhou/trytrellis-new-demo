export type Product = "consult" | "mcn";

export interface JwtPayload {
	sub: string;
	email: string;
	product: Product;
	/** MCN only — merchant | creator | admin */
	role?: string;
}

export interface AuthConfig {
	jwtSecret: string;
	accessTokenTtlSeconds?: number;
}

export const DEFAULT_ACCESS_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function createAuthConfigFromEnv(
	env: NodeJS.ProcessEnv = process.env,
): AuthConfig {
	const jwtSecret = env.JWT_SECRET;
	if (!jwtSecret) {
		throw new Error("JWT_SECRET is required");
	}
	return {
		jwtSecret,
		accessTokenTtlSeconds: env.JWT_ACCESS_TTL_SECONDS
			? Number.parseInt(env.JWT_ACCESS_TTL_SECONDS, 10)
			: undefined,
	};
}
