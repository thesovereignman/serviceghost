# AWS Toolkit and SES readiness

Verified 2026-09-25. This records current installation and read-only provider checks; it is not a claim that assessment email is live.

## Agent Toolkit installed and connected

- AWS CLI 2.36.19 and uv 0.11.7 are installed.
- The official Toolkit installer completed and installed 24 default skills. The remote catalog returned 110 skills using the restricted profile.
- AWS MCP entries exist in Claude, Codex, Cursor, Gemini, Kiro, OpenCode and Windsurf. Each entry explicitly selects `AWS_MCP_PROXY_PROFILES=serviceghost-agent`. Other entries and generated commands were preserved. Configuration backups were retained locally.
- AWS rules were added with stable markers to this worktree's agent instruction files. OpenClaw/Pi received skills; their MCP integration is not supported by this installer.
- Both a direct CLI query and a real AWS MCP `run_script` query returned `arn:aws:iam::195458690489:user/serviceghost-agent`. MCP reported successful `STS.GetCallerIdentity` and `SESv2.GetAccount` API calls.
- The identity is restricted to Service Ghost email readiness reads plus browser-based local sign-in. It cannot send email, deploy the website, modify SES, or create infrastructure. CloudFormation source is `infrastructure/assessment/agent-identity.json`.
- This existing Codex task does not hot-load newly configured MCP tools. Start a new Codex session to expose them normally; the standalone installed connection has already been tested successfully.
- AWS browser-login credentials last 12 hours and can refresh for up to 90 days, per the official setup guide. To use another account later, authenticate its named profile, add only that approved profile to the space-separated MCP profile list, and restart the agent tool.

No password, MFA seed, access key, session credential or API token is stored in this document or repository. The user completed browser sign-in; the resulting identity was verified independently.

## Live SES checks

| Check | Verified result |
|---|---|
| Account / region | `195458690489` / `us-west-2` |
| Production access / sending | Both enabled |
| Enforcement status | `HEALTHY` |
| Daily quota / rate | 50,000 / 14 per second; application pilot cap is separately 50 per UTC day |
| Sent in prior 24 hours at verification | 0 |
| Account suppression | Bounce and complaint enabled |
| `tx.serviceghostmail.com` | Verified for sending; DKIM and custom MAIL FROM both SUCCESS |
| `news.serviceghostmail.com` | Verified for sending; DKIM and custom MAIL FROM both SUCCESS |
| `sg-tx` and `sg-news` | Enabled SNS destinations for bounce, complaint and delivery |
| Tenant | `service-ghost`; existing sender association inspected |

Domain verification is only the sender prerequisite. Existing SNS subscriptions were email alerts, so they do not yet update application suppression automatically.

## Prepared, not activated

`infrastructure/assessment/email-events.json` adds the application SQS queue, dead-letter queue, exact-topic subscriptions, source restriction and dead-letter alarm. It preserves the existing email alerts. The template was validated; the stack has not been deployed.

The application sender and reminders default off. Runtime sending credentials, event queues, scheduler, calendar feed and reply receipt bridge must be connected in a preview and tested before launch. GHL never sends scorecard or reminder email in this design.

## Integration discrepancies to resolve

- The authenticated GHL Service Ghost location is `NYmYVqVZwVYD1f0hE3Qa`. Current settings disable duplicate contacts and list email then phone as unique identifiers. This is read-only evidence, not verification that contact creation has no email-triggering workflows.
- GHL currently lists `hello@serviceghost.co` and branded domain `link.serviceghost.co`; the application initially proposes Reply-To `hello@serviceghost.ai`. Choose and test the monitored inbox instead of assuming these are interchangeable.
- The existing website Launch Call points to Cal.com. The new free-assessment booking adapter targets GHL; the actual assessment calendar still needs selection and a real booking-event test.
- The AWS rules request a skill named `aws-secrets-manager`, but that exact skill returned unavailable in the catalog during setup. No secret retrieval was attempted. Use a current catalog-discovered skill before a future secret-handling task.

## Sources

- [Official AWS Toolkit setup](https://raw.githubusercontent.com/aws/agent-toolkit-for-aws/refs/heads/main/setup-instructions/setup.md)
- [AWS MCP uses existing service permissions](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/security_iam_service-with-iam.html)
