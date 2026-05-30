import { z } from "zod";

export const userRoleSchema = z.enum(["merchant", "creator", "admin"]);

export type UserRole = z.infer<typeof userRoleSchema>;
