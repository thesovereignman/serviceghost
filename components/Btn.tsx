import React from 'react';
import Link from 'next/link';

interface BtnProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'accent' | 'ghost';
  size?: 'sm' | 'lg' | '';
  arrow?: boolean;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  style?: React.CSSProperties;
}

export function Btn({ children, variant = 'default', size, arrow, href, onClick, type = 'button', style }: BtnProps) {
  const cls = `btn ${variant} ${size || ''}`.trim();
  const content = <>{children}{arrow ? <span style={{ marginLeft: 2 }}>→</span> : null}</>;
  if (href) return <Link href={href} className={cls} style={style}>{content}</Link>;
  return <button type={type} className={cls} onClick={onClick} style={style}>{content}</button>;
}
