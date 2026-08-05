import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { template: '%s — Service Ghost', default: 'Service Ghost' },
  description: 'AI-powered marketing for SMBs. Done for you. Billed on outcomes.',
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing">
      {children}
    </div>
  )
}
