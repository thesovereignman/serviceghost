CREATE TABLE "business_foundations" (
	"tenant_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"content" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "business_foundations_tenant_version_key" UNIQUE("tenant_id","version"),
	CONSTRAINT "business_foundations_version_check" CHECK ("business_foundations"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "foundation_confirmations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"content_hash" text NOT NULL,
	"confirmed_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "foundation_confirmations_tenant_version_key" UNIQUE("tenant_id","version")
);
--> statement-breakpoint
ALTER TABLE "business_foundations" ADD CONSTRAINT "business_foundations_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_foundations" ADD CONSTRAINT "business_foundations_created_by_platform_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "foundation_confirmations" ADD CONSTRAINT "foundation_confirmations_confirmed_by_platform_users_id_fk" FOREIGN KEY ("confirmed_by") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "foundation_confirmations" ADD CONSTRAINT "foundation_confirmations_scoped_version_fk" FOREIGN KEY ("tenant_id","version") REFERENCES "public"."business_foundations"("tenant_id","version") ON DELETE no action ON UPDATE no action;