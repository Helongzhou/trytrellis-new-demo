import { jwtVerify, SignJWT } from "jose";
import {
	type AuthConfig,
	DEFAULT_ACCESS_TOKEN_TTL_SECONDS,
	type JwtPayload,
} from "./types";

function secretKey(secret: string): Uint8Array {
	return new TextEncoder().encode(secret);
}

export async function signAccessToken(
	payload: JwtPayload,
	config: AuthConfig,
): Promise<string> {
	const ttl = config.accessTokenTtlSeconds ?? DEFAULT_ACCESS_TOKEN_TTL_SECONDS;
	return new SignJWT({ ...payload })
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(payload.sub)
		.setIssuedAt()
		.setExpirationTime(`${ttl}s`)
		.sign(secretKey(config.jwtSecret));
}

export async function verifyAccessToken(
	token: string,
	config: AuthConfig,
): Promise<JwtPayload | null> {
	try {
		const { payload } = await jwtVerify(token, secretKey(config.jwtSecret));
		if (
			typeof payload.sub !== "string" ||
			typeof payload.email !== "string" ||
			(payload.product !== "consult" && payload.product !== "mcn")
		) {
			return null;
		}
		return {
			sub: payload.sub,
			email: payload.email,
			product: payload.product,
			role: typeof payload.role === "string" ? payload.role : undefined,
		};
	} catch {
		return null;
	}
}

/** Extract Bearer token from Authorization header */
export function extractBearerToken(
	authorizationHeader: string | undefined,
): string | null {
	if (!authorizationHeader?.startsWith("Bearer ")) {
		return null;
	}
	return authorizationHeader.slice("Bearer ".length).trim() || null;
}
