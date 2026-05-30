import { z } from "zod";

export const healthChecksSchema = z.object({
	database: z.enum(["ok", "error", "skipped"]),
});

export const healthResponseSchema = z.object({
	success: z.boolean(),
	reason: z.string(),
	service: z.string(),
	checks: healthChecksSchema.optional(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
export type HealthChecks = z.infer<typeof healthChecksSchema>;
