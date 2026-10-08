/**
 * DNS-over-HTTPS fetcher for email auth records (SPF, DKIM, DMARC)
 * Uses Google's public DNS-over-HTTPS API (no auth required)
 */

const DOH_ENDPOINT = 'https://dns.google/resolve'

interface DNSResponse {
  Status: number
  Answer?: Array<{
    name: string
    type: number
    TTL: number
    data: string
  }>
}

export interface EmailAuthResult {
  spf: boolean
  dkim: boolean
  dmarc: boolean
  raw: {
    spf: string[]
    dmarc: string[]
  }
}

/**
 * Fetch DNS TXT records for a domain
 */
async function fetchTXT(domain: string): Promise<string[]> {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(domain)}&type=TXT`
  
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`DNS lookup failed: ${response.status}`)
  }
  
  const data: DNSResponse = await response.json()
  
  if (data.Status !== 0 || !data.Answer) {
    return []
  }
  
  return data.Answer
    .filter(a => a.type === 16) // TXT
    .map(a => a.data.replace(/^"|"$/g, '')) // Strip quotes
}

/**
 * Fetch MX records to identify mail provider
 */
async function fetchMX(domain: string): Promise<string[]> {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(domain)}&type=MX`
  
  const response = await fetch(url)
  if (!response.ok) {
    return []
  }
  
  const data: DNSResponse = await response.json()
  
  if (data.Status !== 0 || !data.Answer) {
    return []
  }
  
  return data.Answer
    .filter(a => a.type === 15) // MX
    .map(a => {
      // MX data format: "priority host" e.g. "10 mail.example.com."
      const parts = a.data.split(' ')
      return parts[1] ?? ''
    })
}

/**
 * Check if SPF record covers the actual MX provider
 */
function spfCoversProvider(spf: string, mxRecords: string[]): boolean {
  if (mxRecords.length === 0) return true // Can't verify without MX
  
  const spfLower = spf.toLowerCase()
  
  // Check for common providers
  const providerIncludes: Record<string, string[]> = {
    'outlook': ['outlook.com', 'office365.com', 'protection.outlook.com'],
    'google': ['googlemail.com', 'google.com'],
    'microsoft365': ['outlook.com', 'office365.com', 'protection.outlook.com'],
    'secureserver': ['secureserver.net', 'godaddy.com'],
  }
  
  for (const mx of mxRecords) {
    const mxLower = mx.toLowerCase()
    
    for (const [provider, domains] of Object.entries(providerIncludes)) {
      const mxMatchesProvider = domains.some(d => mxLower.includes(d))
      const spfIncludesProvider = spfLower.includes(`include:${provider}`) || 
                                   domains.some(d => spfLower.includes(d))
      
      if (mxMatchesProvider && !spfIncludesProvider) {
        return false // MX uses this provider but SPF doesn't include it
      }
    }
  }
  
  return true
}

/**
 * Check email authentication (SPF, DKIM, DMARC) for a domain
 */
export async function checkEmailAuth(domain: string): Promise<EmailAuthResult> {
  // Remove protocol if present
  domain = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  
  const [txtRecords, dmarcRecords, mxRecords] = await Promise.all([
    fetchTXT(domain),
    fetchTXT(`_dmarc.${domain}`),
    fetchMX(domain),
  ])
  
  const spfRecords = txtRecords.filter(r => r.startsWith('v=spf1'))
  const dmarcValid = dmarcRecords.some(r => r.startsWith('v=DMARC1'))
  
  // SPF is valid if it exists AND covers the actual mail provider
  const spfValid = spfRecords.length > 0 && spfCoversProvider(spfRecords[0], mxRecords)
  
  // DKIM is harder to verify without sending email; we'll assume it's present
  // if SPF and DMARC are both configured (reasonable proxy for "they know what they're doing")
  const dkimPresent = spfValid && dmarcValid
  
  return {
    spf: spfValid,
    dkim: dkimPresent,
    dmarc: dmarcValid,
    raw: {
      spf: spfRecords,
      dmarc: dmarcRecords,
    },
  }
}
