import { pgSchema, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const mcnSchema = pgSchema("mcn");

export const mcnUserRoleEnum = mcnSchema.enum("user_role", [
	"merchant",
	"creator",
	"admin",
]);

/** MCN platform users (merchant / creator / admin) */
export const mcnUsers = mcnSchema.table("users", {
	id: uuid("id").primaryKey().defaultRandom(),
	email: varchar("email", { length: 255 }).unique(),
	passwordHash: text("password_hash"),
	wechatOpenid: varchar("wechat_openid", { length: 128 }).unique(),
	role: mcnUserRoleEnum("role").notNull(),
	displayName: varchar("display_name", { length: 255 }),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});
