CREATE TABLE "platform_mfa_grants" (
	"session_id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"factor_id" text NOT NULL,
	"verified_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "platform_mfa_grants" ADD CONSTRAINT "platform_mfa_grants_session_id_platform_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."platform_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform_mfa_grants" ADD CONSTRAINT "platform_mfa_grants_user_id_platform_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."platform_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform_mfa_grants" ADD CONSTRAINT "platform_mfa_grants_factor_id_platform_two_factors_id_fk" FOREIGN KEY ("factor_id") REFERENCES "public"."platform_two_factors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "platform_mfa_grants_user_idx" ON "platform_mfa_grants" USING btree ("user_id");