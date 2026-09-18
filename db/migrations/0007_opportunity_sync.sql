CREATE TABLE "opportunity_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"connection_version" integer NOT NULL,
	"snapshot" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "opportunity_snapshots_job_id_unique" UNIQUE("job_id")
);
--> statement-breakpoint
CREATE TABLE "opportunity_sync_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"connection_id" uuid NOT NULL,
	"connection_version" integer NOT NULL,
	"request_key" uuid NOT NULL,
	"requested_by" text NOT NULL,
	"state" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"available_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_token" uuid,
	"lease_expires_at" timestamp with time zone,
	"error_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "opportunity_sync_jobs_request_key" UNIQUE("tenant_id","request_key"),
	CONSTRAINT "opportunity_sync_jobs_tenant_id_key" UNIQUE("tenant_id","id"),
	CONSTRAINT "opportunity_sync_jobs_state_check" CHECK ("opportunity_sync_jobs"."state" in ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
	CONSTRAINT "opportunity_sync_jobs_attempts_check" CHECK ("opportunity_sync_jobs"."attempts" >= 0 and "opportunity_sync_jobs"."attempts" <= 3),
	CONSTRAINT "opportunity_sync_jobs_version_check" CHECK ("opportunity_sync_jobs"."connection_version" > 0),
	CONSTRAINT "opportunity_sync_jobs_lease_check" CHECK (("opportunity_sync_jobs"."state" = 'running' and "opportunity_sync_jobs"."lease_token" is not null and "opportunity_sync_jobs"."lease_expires_at" is not null) or ("opportunity_sync_jobs"."state" <> 'running' and "opportunity_sync_jobs"."lease_token" is null and "opportunity_sync_jobs"."lease_expires_at" is null))
);
--> statement-breakpoint
ALTER TABLE "opportunity_snapshots" ADD CONSTRAINT "opportunity_snapshots_scoped_job_fk" FOREIGN KEY ("tenant_id","job_id") REFERENCES "public"."opportunity_sync_jobs"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_sync_jobs" ADD CONSTRAINT "opportunity_sync_jobs_requested_by_platform_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_sync_jobs" ADD CONSTRAINT "opportunity_sync_jobs_scoped_connection_fk" FOREIGN KEY ("tenant_id","connection_id") REFERENCES "public"."customer_connections"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "opportunity_snapshots_tenant_created_idx" ON "opportunity_snapshots" USING btree ("tenant_id","created_at");--> statement-breakpoint
CREATE INDEX "opportunity_sync_jobs_poll_idx" ON "opportunity_sync_jobs" USING btree ("state","available_at");