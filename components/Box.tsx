import React from 'react';

interface BoxProps {
  w?: number | string;
  h?: number | string;
  ratio?: string;
  label?: string;
  diag?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  className?: string;
}

export function Box({ w, h, ratio, label, diag = true, style = {}, children, className }: BoxProps) {
  const s: React.CSSProperties = { ...style };
  if (w) s.width = typeof w === 'number' ? w : w;
  if (h) s.height = typeof h === 'number' ? h : h;
  if (ratio) s.aspectRatio = ratio;
  return (
    <div className={`box${diag ? ' diag' : ''}${className ? ' ' + className : ''}`} style={s}>
      {children ?? (label ? <span className="label">{label}</span> : null)}
    </div>
  );
}
