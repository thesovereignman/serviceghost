CREATE TABLE "connection_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"connection_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"kind" text NOT NULL,
	"actor_id" text NOT NULL,
	"location_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "connection_events_connection_version_key" UNIQUE("connection_id","version"),
	CONSTRAINT "connection_events_kind_check" CHECK ("connection_events"."kind" in ('authorized', 'revoked'))
);
--> statement-breakpoint
CREATE TABLE "customer_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"provider" text DEFAULT 'ghl' NOT NULL,
	"location_id" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"state" text NOT NULL,
	"encrypted_token" text,
	"authorized_by" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customer_connections_tenant_provider_key" UNIQUE("tenant_id","provider"),
	CONSTRAINT "customer_connections_tenant_id_key" UNIQUE("tenant_id","id"),
	CONSTRAINT "customer_connections_provider_check" CHECK ("customer_connections"."provider" = 'ghl'),
	CONSTRAINT "customer_connections_version_check" CHECK ("customer_connections"."version" > 0),
	CONSTRAINT "customer_connections_state_check" CHECK (("customer_connections"."state" = 'authorized' and "customer_connections"."encrypted_token" is not null) or ("customer_connections"."state" = 'revoked' and "customer_connections"."encrypted_token" is null))
);
--> statement-breakpoint
ALTER TABLE "connection_events" ADD CONSTRAINT "connection_events_actor_id_platform_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "connection_events" ADD CONSTRAINT "connection_events_scoped_connection_fk" FOREIGN KEY ("tenant_id","connection_id") REFERENCES "public"."customer_connections"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_connections" ADD CONSTRAINT "customer_connections_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_connections" ADD CONSTRAINT "customer_connections_authorized_by_platform_users_id_fk" FOREIGN KEY ("authorized_by") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;