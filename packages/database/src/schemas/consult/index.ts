import { pgSchema, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const consultSchema = pgSchema("consult");

/** Patient accounts for AI consultation */
export const consultUsers = consultSchema.table("users", {
	id: uuid("id").primaryKey().defaultRandom(),
	email: varchar("email", { length: 255 }).notNull().unique(),
	passwordHash: text("password_hash").notNull(),
	region: varchar("region", { length: 16 }).notNull().default("CN"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

/** Consultation sessions (chat threads) */
export const consultSessions = consultSchema.table("sessions", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id")
		.notNull()
		.references(() => consultUsers.id),
	title: varchar("title", { length: 255 }),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

/** AI turn audit trail — required for compliance */
export const consultAuditLogs = consultSchema.table("audit_logs", {
	id: uuid("id").primaryKey().defaultRandom(),
	sessionId: uuid("session_id")
		.notNull()
		.references(() => consultSessions.id),
	userId: uuid("user_id")
		.notNull()
		.references(() => consultUsers.id),
	eventType: varchar("event_type", { length: 64 }).notNull(),
	payload: text("payload").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});
