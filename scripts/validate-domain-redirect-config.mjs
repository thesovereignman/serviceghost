#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const VERCEL_CONFIG_PATH = path.join(ROOT, 'vercel.json')
const PROXY_PATH = path.join(ROOT, 'proxy.ts')

const requiredHosts = ['serviceghost.co', 'www.serviceghost.co', 'www.serviceghost.ai']

function fail(message) {
  console.error(`\n[domain-redirect-check] ${message}\n`)
  process.exit(1)
}

function hasHostRule(redirects, source, host, destination) {
  return redirects.some(
    (rule) =>
      rule?.source === source &&
      rule?.destination === destination &&
      rule?.permanent === true &&
      Array.isArray(rule?.has) &&
      rule.has.some((h) => h?.type === 'host' && h?.value === host)
  )
}

if (!fs.existsSync(VERCEL_CONFIG_PATH)) {
  fail('Missing vercel.json')
}
if (!fs.existsSync(PROXY_PATH)) {
  fail('Missing proxy.ts')
}

const vercelConfig = JSON.parse(fs.readFileSync(VERCEL_CONFIG_PATH, 'utf8'))
const redirects = Array.isArray(vercelConfig.redirects) ? vercelConfig.redirects : []

for (const host of requiredHosts) {
  const homeOk = hasHostRule(redirects, '/', host, 'https://serviceghost.ai/')
  const pathOk = hasHostRule(redirects, '/:path*', host, 'https://serviceghost.ai/:path*')
  if (!homeOk || !pathOk) {
    fail(
      `Missing required redirect rules for host "${host}". Need BOTH "/" and "/:path*" to serviceghost.ai.`
    )
  }
}

const proxyText = fs.readFileSync(PROXY_PATH, 'utf8')
for (const host of requiredHosts) {
  if (!proxyText.includes(`'${host}'`)) {
    fail(`proxy.ts alias allowlist is missing "${host}"`)
  }
}

console.log('[domain-redirect-check] Redirect config is valid.')
