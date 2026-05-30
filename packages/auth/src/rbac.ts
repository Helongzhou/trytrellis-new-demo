import type { JwtPayload } from "./types";

export function assertProduct(
	payload: JwtPayload,
	expected: JwtPayload["product"],
): boolean {
	return payload.product === expected;
}

export function assertRole(payload: JwtPayload, allowed: string[]): boolean {
	if (!payload.role) {
		return false;
	}
	return allowed.includes(payload.role);
}
