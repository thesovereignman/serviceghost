/**
 * The registrable domain of a host, used only as a rate-limit key
 * (docs/email/SES-RULES.md P6: a per-recipient-domain daily cap), so that
 * a@mail.example.com and b@example.com share one budget.
 *
 * This is an approximation, not the Public Suffix List: it knows the common
 * two-label public suffixes below and otherwise takes the last two labels.
 * An unknown multi-label suffix makes the key broader (everyone under
 * example.xx shares one budget), which errs toward fewer sends.
 */
const MULTI_LABEL_SUFFIXES = new Set([
  'co.uk', 'org.uk', 'me.uk', 'ltd.uk', 'plc.uk', 'net.uk', 'ac.uk', 'gov.uk', 'sch.uk',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au', 'id.au', 'asn.au',
  'co.nz', 'net.nz', 'org.nz', 'ac.nz', 'govt.nz',
  'co.za', 'org.za', 'web.za', 'net.za',
  'com.br', 'net.br', 'org.br', 'com.mx', 'org.mx', 'com.ar', 'com.co', 'com.pe', 'com.ve', 'com.ec', 'com.uy',
  'co.jp', 'ne.jp', 'or.jp', 'ac.jp', 'co.kr', 'or.kr', 'com.cn', 'net.cn', 'org.cn', 'com.tw', 'com.hk', 'com.sg', 'com.my',
  'com.ph', 'co.id', 'co.th', 'com.vn', 'co.in', 'net.in', 'org.in', 'firm.in', 'gen.in', 'ind.in', 'com.pk',
  'com.tr', 'co.il', 'org.il', 'com.sa', 'com.eg', 'com.ng', 'co.ke', 'com.gh',
  'qc.ca', 'on.ca', 'bc.ca', 'ab.ca', 'com.es', 'com.pt', 'com.pl', 'com.gr', 'com.ua', 'co.at', 'or.at', 'com.ru',
])

export function registrableDomain(host: string): string {
  const labels = host.trim().toLowerCase().replace(/\.$/, '').split('.').filter(Boolean)
  if (labels.length <= 2) return labels.join('.')
  const lastTwo = labels.slice(-2).join('.')
  return MULTI_LABEL_SUFFIXES.has(lastTwo) ? labels.slice(-3).join('.') : lastTwo
}
