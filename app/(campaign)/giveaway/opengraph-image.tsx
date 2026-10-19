import { ImageResponse } from 'next/og'

export const alt = 'Golden Ticket: win a $4,997 Job Capture Launch business upgrade, presented by Service Ghost'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#073f35', color: '#f8f5e9', fontFamily: 'sans-serif', padding: '48px' }}>
      <div style={{ fontSize: 24, letterSpacing: 8, color: '#e5c77e', marginBottom: 24 }}>THE GOLDEN TICKET</div>
      <div style={{ display: 'flex', width: 1000, flexDirection: 'column', alignItems: 'center', border: '3px solid #d9bd77', borderRadius: 22, padding: '34px', background: '#fbf5df', color: '#073f35' }}>
        <div style={{ fontSize: 34 }}>WIN A BUSINESS UPGRADE</div>
        <div style={{ fontSize: 112, fontWeight: 800, color: '#88641b', lineHeight: 1.2 }}>$4,997</div>
        <div style={{ fontSize: 32 }}>One Job Capture Launch · One winner</div>
      </div>
      <div style={{ fontSize: 22, marginTop: 27 }}>Free entry · Official rules apply · Presented by Service Ghost</div>
    </div>,
    size,
  )
}
