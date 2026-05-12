import { Box } from './Box';

export function LogoWall({ count = 7, label = 'Trusted by 600+ SMBs' }: { count?: number; label?: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="mono" style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, letterSpacing: '.1em', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${count}, 1fr)`, gap: 24, alignItems: 'center' }}>
        {Array.from({ length: count }).map((_, i) => (
          <Box key={i} h={28} label={`logo ${i + 1}`} diag={false} style={{ background: 'transparent', border: 'none', color: 'var(--muted-2)', fontSize: 13 }} />
        ))}
      </div>
    </div>
  );
}
