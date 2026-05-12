import React from 'react';

interface ChipProps {
  children: React.ReactNode;
  tone?: 'mint' | 'coral' | 'yellow' | 'ghost' | '';
}

const TONE_CLASS: Record<string, string> = {
  mint: 'mint',
  coral: 'coral',
  yellow: 'yellow',
  ghost: 'ghost-chip',
  '': '',
};

export function Chip({ children, tone = '' }: ChipProps) {
  return <span className={`chip ${TONE_CLASS[tone] ?? ''}`}>{children}</span>;
}
