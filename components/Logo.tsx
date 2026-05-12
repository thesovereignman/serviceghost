import Link from 'next/link';

export function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <Link href="/" className="wf-logo" style={inverted ? { color: '#fff' } : {}}>
      <div className="glyph" style={inverted ? { background: '#fff' } : {}} />
      <span>Service Ghost</span>
    </Link>
  );
}
