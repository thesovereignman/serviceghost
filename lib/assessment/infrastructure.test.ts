import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { SES_CONFIGURATION_SETS, SES_REGION, SES_SENDING_DOMAINS, SES_TENANT_NAME } from '@/lib/email/ses'
import { SES_EVENT_TOPICS } from '@/lib/email/events'
import { ASSESSMENT_EVENT_DLQ_URL, ASSESSMENT_EVENT_QUEUE_URL } from './sweep-gate'

// Structural checks on the CloudFormation templates the founder deploys
// (infrastructure/assessment/README.md), and on their agreement with the code.
type Json = Record<string, unknown>
const load = (name: string) => JSON.parse(readFileSync(`infrastructure/assessment/${name}`, 'utf8')) as { Resources: Record<string, { Type: string; Condition?: string; Properties: Json }>; Parameters?: Record<string, Json>; Conditions?: Json; Outputs?: Json }
const ACCOUNT = '195458690489'

function refs(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((item) => refs(item, found))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'Ref' && typeof item === 'string') found.push(item)
      else if (key === 'Fn::GetAtt' && Array.isArray(item)) found.push(String(item[0]))
      else refs(item, found)
    }
  }
  return found
}

function assertRefsResolve(template: ReturnType<typeof load>) {
  const known = new Set([...Object.keys(template.Resources), ...Object.keys(template.Parameters ?? {}), 'AWS::NoValue', 'AWS::AccountId', 'AWS::Region'])
  for (const ref of refs(template)) assert.ok(known.has(ref), `unresolved Ref ${ref}`)
  for (const resource of Object.values(template.Resources)) if (resource.Condition) assert.ok(template.Conditions && resource.Condition in template.Conditions)
}

test('email-events.json: SQS subscriptions on the three SES topics, filtered to Service Ghost events; nothing else subscribed', () => {
  const template = load('email-events.json')
  assertRefsResolve(template)
  const subscriptions = Object.values(template.Resources).filter((resource) => resource.Type === 'AWS::SNS::Subscription')
  assert.deepEqual(subscriptions.map((s) => s.Properties.TopicArn).sort(), [...SES_EVENT_TOPICS].sort())
  for (const subscription of subscriptions) {
    assert.equal(subscription.Properties.Protocol, 'sqs', 'the template never touches the existing email subscriptions')
    assert.equal(subscription.Properties.RawMessageDelivery, false, 'the consumer parses the SNS envelope')
    assert.equal(subscription.Properties.FilterPolicyScope, 'MessageBody')
    assert.deepEqual(subscription.Properties.FilterPolicy, { mail: { tags: { brand: [SES_TENANT_NAME] } } })
  }
  const queues = Object.values(template.Resources).filter((resource) => resource.Type === 'AWS::SQS::Queue').map((q) => q.Properties.QueueName)
  assert.deepEqual(queues.map((name) => `https://sqs.${SES_REGION}.amazonaws.com/${ACCOUNT}/${name}`).sort(), [ASSESSMENT_EVENT_QUEUE_URL, ASSESSMENT_EVENT_DLQ_URL].sort())
})

test('runtime-role.json: trusted only by Vercel project serviceghost in production; SES as the tenant; the SG queue only', () => {
  const template = load('runtime-role.json')
  assertRefsResolve(template)
  const provider = template.Resources.VercelOidcProvider.Properties
  assert.equal(provider.Url, 'https://oidc.vercel.com/coolcompany')
  assert.deepEqual(provider.ClientIdList, ['https://vercel.com/coolcompany'])
  const role = template.Resources.RuntimeRole.Properties as { AssumeRolePolicyDocument: { Statement: Json[] }; Policies: { PolicyDocument: { Statement: Json[] } }[] }
  const [trust] = role.AssumeRolePolicyDocument.Statement
  assert.equal(role.AssumeRolePolicyDocument.Statement.length, 1)
  assert.equal(trust.Action, 'sts:AssumeRoleWithWebIdentity')
  assert.deepEqual(trust.Condition, { StringEquals: {
    'oidc.vercel.com/coolcompany:aud': 'https://vercel.com/coolcompany',
    'oidc.vercel.com/coolcompany:sub': 'owner:coolcompany:project:serviceghost:environment:production',
  } })
  const statements = role.Policies.flatMap((policy) => policy.PolicyDocument.Statement)
  assert.ok(statements.every((statement) => statement.Effect === 'Allow' && statement.Resource !== '*' && !JSON.stringify(statement.Action).includes('*')))
  const send = statements.find((statement) => statement.Action === 'ses:SendEmail')!
  assert.deepEqual((send.Resource as string[]).sort(), [
    ...Object.values(SES_SENDING_DOMAINS).map((domain) => `arn:aws:ses:${SES_REGION}:${ACCOUNT}:identity/${domain}`),
    ...Object.values(SES_CONFIGURATION_SETS).map((set) => `arn:aws:ses:${SES_REGION}:${ACCOUNT}:configuration-set/${set}`),
  ].sort())
  assert.deepEqual(send.Condition, { StringEquals: { 'ses:TenantName': SES_TENANT_NAME, 'ses:ApiVersion': '2' },
    StringLike: { 'ses:FromAddress': Object.values(SES_SENDING_DOMAINS).map((domain) => `*@${domain}`) } })
  const actions = statements.flatMap((statement) => [statement.Action].flat()).sort()
  assert.deepEqual(actions, ['ses:SendEmail', 'sqs:ChangeMessageVisibility', 'sqs:DeleteMessage', 'sqs:GetQueueAttributes', 'sqs:ReceiveMessage'])
  const parameters = template.Parameters!
  assert.equal(parameters.EventQueueArn.Default, `arn:aws:sqs:${SES_REGION}:${ACCOUNT}:sg-assessment-events`)
  assert.equal(parameters.DeadLetterQueueArn.Default, `arn:aws:sqs:${SES_REGION}:${ACCOUNT}:sg-assessment-events-dlq`)
})
