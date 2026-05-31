ALTER TABLE "mcn"."users" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "mcn"."users" ALTER COLUMN "password_hash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "mcn"."users" ADD COLUMN "wechat_openid" varchar(128);--> statement-breakpoint
ALTER TABLE "mcn"."users" ADD CONSTRAINT "users_wechat_openid_unique" UNIQUE("wechat_openid");
