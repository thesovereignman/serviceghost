# Service Ghost AWS setup: SES event queue and runtime role

Two CloudFormation templates for account `195458690489`, region `us-west-2`. The founder deploys both. Nothing in this repository deploys them, and no agent has run them.

| Template | Stack name | Creates |
|---|---|---|
| `email-events.json` | `sg-assessment-events` | The SES event queue and its dead-letter queue, subscribed to the three shared SES topics, filtered to Service Ghost events |
| `runtime-role.json` | `sg-vercel-runtime-role` | The Vercel OIDC identity provider for team `coolcompany` (unless it already exists) and the role the production app assumes |

Deploy `email-events.json` first: the role's queue permissions name its queues.

## What each template creates

### `email-events.json`

- **`sg-assessment-events`** (SQS, SSE-SQS encryption, 14-day retention, 120-second visibility timeout). After five failed reads a message moves to the dead-letter queue.
- **`sg-assessment-events-dlq`**, the dead-letter queue (14-day retention).
- **A queue policy.** Only SNS may send to the queue, and only from `ses-bounces`, `ses-complaints` and `ses-deliveries` in this account.
- **Three new SNS subscriptions**, one per topic, protocol `sqs`, with this filter policy on the message body:

  ```json
  { "mail": { "tags": { "brand": ["service-ghost"] } } }
  ```

  SES publishes the event JSON as the message body, and every Service Ghost send carries the tag `brand=service-ghost` (`lib/email/ses.ts`). So the other brands' bounces, complaints and deliveries on the same topics never reach this queue, and neither does anything that is not JSON. The app also ignores them if they do arrive (P6). A filter policy change can take up to 15 minutes to apply everywhere.
- **The existing email subscriptions** on those topics (to `jason@coolestcompanyever.com`) are not touched. They keep receiving every event.
- **A CloudWatch alarm**, `sg-assessment-events-dlq`. It fires when the dead-letter queue has a visible message and notifies `arn:aws:sns:us-west-2:195458690489:ses-reputation-alarms`. That topic's existence and subscribers were not verifiable read-only; check it exists and has a confirmed subscriber, or the alarm notifies nobody.

Outputs: `QueueUrl`, `QueueArn`, `DeadLetterQueueUrl`, `DeadLetterQueueArn`.

### `runtime-role.json`

- **The Vercel OIDC identity provider**, URL `https://oidc.vercel.com/coolcompany`, audience `https://vercel.com/coolcompany` (Vercel's team issuer mode). IAM allows one provider per URL. If one already exists, pass its ARN as `ExistingOidcProviderArn` and the stack reuses it without creating or changing anything. Thumbprints are optional (`OidcThumbprints`); left empty, IAM retrieves the provider's top intermediate CA thumbprint itself.
- **The IAM role `sg-vercel-production-runtime`.** Its trust policy allows `sts:AssumeRoleWithWebIdentity` only when the token's claims are exactly:
  - `aud` = `https://vercel.com/coolcompany`
  - `sub` = `owner:coolcompany:project:serviceghost:environment:production`

  Preview and development deployments, and any other project on the team, cannot assume it.
- **Permissions**, all Allow, nothing else:

  | Action | Resource | Conditions |
  |---|---|---|
  | `ses:SendEmail` | identities `tx.serviceghostmail.com` and `news.serviceghostmail.com`; configuration sets `sg-tx` and `sg-news` | `ses:TenantName` = `service-ghost`, `ses:ApiVersion` = `2`, `ses:FromAddress` like `*@tx.serviceghostmail.com` or `*@news.serviceghostmail.com` |
  | `sqs:ReceiveMessage`, `sqs:DeleteMessage`, `sqs:ChangeMessageVisibility` | `sg-assessment-events` | |
  | `sqs:GetQueueAttributes` | `sg-assessment-events`, `sg-assessment-events-dlq` | |

  Notes on those choices:
  - **The tenant is a condition key, not a resource.** The Service Authorization Reference lists identity, configuration set and template as the resource types for SendEmail. The tenant ARN (`tenant/service-ghost/<tenant id>`) is not one of them, so the tenant is enforced with `ses:TenantName`, as in AWS's own tenant examples. A send without `TenantName: service-ghost` is refused, and so is `SendRawEmail` or SES API v1.
  - **`sqs:ChangeMessageVisibility`** lets the drain make a failed Service Ghost event visible again after 30 seconds, so the next sweep retries it (P7).
  - **`sqs:GetQueueAttributes` on the dead-letter queue** backs the dispatch gate: email waits while it holds any message. The main queue's counts are no longer read, but the grant on it is harmless read access.

Output: `RoleArn`.

## Deploy: CLI

Run with an administrator profile (not the read-only `serviceghost-agent` user), from the repository root. Each stack is created from a change set, so you see exactly what will be created before anything is.

Optional first: lint both templates. This downloads `cfn-lint` from PyPI.

```sh
uvx cfn-lint infrastructure/assessment/email-events.json infrastructure/assessment/runtime-role.json
```

### 1. The event queue

```sh
aws cloudformation create-change-set --region us-west-2 \
  --stack-name sg-assessment-events --change-set-name initial --change-set-type CREATE \
  --template-body file://infrastructure/assessment/email-events.json
aws cloudformation describe-change-set --region us-west-2 --stack-name sg-assessment-events --change-set-name initial \
  --query 'Changes[].ResourceChange.[Action,ResourceType,LogicalResourceId]' --output table
aws cloudformation execute-change-set --region us-west-2 --stack-name sg-assessment-events --change-set-name initial
aws cloudformation wait stack-create-complete --region us-west-2 --stack-name sg-assessment-events
aws cloudformation describe-stacks --region us-west-2 --stack-name sg-assessment-events --query 'Stacks[0].Outputs' --output table
```

The change set should show only `Add` rows: 2 queues, 1 queue policy, 1 alarm and 3 subscriptions.

If the stack already exists from the earlier template (no filter policy), use `--change-set-type UPDATE`. The change set should then show three `Modify` rows on the subscriptions, and SNS applies the filter in place.

Check the filters:

```sh
for topic in ses-bounces ses-complaints ses-deliveries; do
  aws sns list-subscriptions-by-topic --region us-west-2 --topic-arn arn:aws:sns:us-west-2:195458690489:$topic \
    --query 'Subscriptions[].[Protocol,Endpoint,SubscriptionArn]' --output table
done
aws sns get-subscription-attributes --region us-west-2 --subscription-arn <the sqs SubscriptionArn> \
  --query 'Attributes.[FilterPolicyScope,FilterPolicy]'
```

Each topic should list the unchanged `email` subscription and one `sqs` subscription whose scope is `MessageBody`.

### 2. The runtime role

```sh
aws iam list-open-id-connect-providers   # is oidc.vercel.com/coolcompany already there?
aws cloudformation create-change-set --region us-west-2 \
  --stack-name sg-vercel-runtime-role --change-set-name initial --change-set-type CREATE \
  --capabilities CAPABILITY_NAMED_IAM \
  --template-body file://infrastructure/assessment/runtime-role.json
  # if the provider exists, add:
  #   --parameters ParameterKey=ExistingOidcProviderArn,ParameterValue=arn:aws:iam::195458690489:oidc-provider/oidc.vercel.com/coolcompany
aws cloudformation describe-change-set --region us-west-2 --stack-name sg-vercel-runtime-role --change-set-name initial \
  --query 'Changes[].ResourceChange.[Action,ResourceType,LogicalResourceId]' --output table
aws cloudformation execute-change-set --region us-west-2 --stack-name sg-vercel-runtime-role --change-set-name initial
aws cloudformation wait stack-create-complete --region us-west-2 --stack-name sg-vercel-runtime-role
aws cloudformation describe-stacks --region us-west-2 --stack-name sg-vercel-runtime-role --query 'Stacks[0].Outputs' --output table
```

## Deploy: console

1. **CloudFormation** (region US West (Oregon)) → **Create stack** → **With new resources** → **Upload a template file** → `email-events.json`. Name it `sg-assessment-events`. On the review page, confirm the resource list above, then submit.
2. **IAM** → **Identity providers**: note whether `oidc.vercel.com/coolcompany` exists and copy its ARN if it does.
3. **CloudFormation** → **Create stack** → upload `runtime-role.json` → name `sg-vercel-runtime-role`. Paste the provider ARN into `ExistingOidcProviderArn` if step 2 found one, otherwise leave it empty. Tick "I acknowledge that AWS CloudFormation might create IAM resources with custom names", then submit.
4. Copy the outputs of both stacks.

## Vercel: Production only

In the Vercel project `serviceghost` (team `coolcompany`):

1. **Settings → Security → Secure backend access with OIDC federation**: enable it, issuer mode **Team**. The app reads the token Vercel provides (`lib/aws/credentials.ts`).
2. **Settings → Environment Variables**, each scoped to **Production** only, never Preview or Development:

   | Variable | Value |
   |---|---|
   | `AWS_ROLE_ARN` | the `RoleArn` output (`arn:aws:iam::195458690489:role/sg-vercel-production-runtime`) |
   | `SG_ASSESSMENT_SES_QUEUE_URL` | the `QueueUrl` output (`https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events`) |
   | `SG_ASSESSMENT_SES_DLQ_URL` | the `DeadLetterQueueUrl` output (`https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events-dlq`) |

   Or with the CLI, which prompts for each value: `vercel env add AWS_ROLE_ARN production` (and the same for the other two).
   - The app refuses the queue URLs outside `VERCEL_ENV=production` (P8). Never set `SG_ASSESSMENT_ALLOW_NONPROD_QUEUE` on a Vercel environment.
   - The region needs no variable: the app pins SES and SQS to `us-west-2`.
3. **Apply migrations 0005 and 0006 before redeploying.** The event consumer writes to `email_sends` and `email_suppressions`. See `docs/db/PRODUCTION-MIGRATION-RUNBOOK.md`.
4. Redeploy production.

## Check it works

- The sweep runs every 2 minutes. In the function logs of `/api/assessment/sweep`, the response carries `events: { configured: true, drained: true, basis: 'empty_receive' }` (or `'caught_up'`) with `failures: 0`. An `aws_credentials_unavailable` refusal on a send, or a sweep failure, means OIDC is not enabled, `AWS_ROLE_ARN` is wrong, or the trust claims do not match.
- A send is recorded in `email_sends` with status `accepted`. The founder's canary is in `docs/assessment/CONFIGURATION.md`: use a real inbox you own, or the SES mailbox simulator.
- `aws sqs get-queue-attributes --region us-west-2 --queue-url <DeadLetterQueueUrl> --attribute-names ApproximateNumberOfMessages` reads `0`.

Then retire the static keys (SES-RULES #11). Once the role is verified, remove `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` from every Vercel environment and redeploy. In IAM, check the key's **Last used** after a day and deactivate it; delete it only once nothing else uses it.

## Rollback

- **Role only.** Remove `AWS_ROLE_ARN` from Vercel and redeploy.
  - The app then uses the default credential chain: the static keys, if still present.
  - Without them, every SES send fails closed with `aws_credentials_unavailable`. Assessment mail stays queued (blocked, retried), and staff alerts fall back to Resend (K3-a).
  - Then `aws cloudformation delete-stack --region us-west-2 --stack-name sg-vercel-runtime-role`. That deletes the role, and the OIDC provider only if this stack created it.
- **Filter only.** Update `sg-assessment-events` with the previous template (`git show <commit>~1:infrastructure/assessment/email-events.json`). The app ignores other brands' events either way.
- **Event queue.**
  1. Remove the two queue URLs from Vercel and redeploy. The sweep stops draining, and assessment email stops dispatching (the gate needs a drained queue).
  2. Then `aws cloudformation delete-stack --region us-west-2 --stack-name sg-assessment-events`. That removes the three SQS subscriptions, both queues (and any messages in them) and the alarm.
  - The email subscriptions and the topics are not part of the stack and stay as they are.
  - Hard bounces and complaints still land on the SES tenant suppression list.
