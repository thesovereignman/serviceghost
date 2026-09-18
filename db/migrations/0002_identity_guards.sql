CREATE TABLE "platform_rate_limits" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "platform_rate_limits_key_unique" UNIQUE("key")
);
--> statement-breakpoint
ALTER TABLE "platform_two_factors" ADD COLUMN "verified" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "platform_two_factors" ADD COLUMN "failed_verification_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "platform_two_factors" ADD COLUMN "locked_until" timestamp with time zone;