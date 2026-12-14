import React from 'react';

export interface LogotypeProps {
  variant?: 'hero' | 'band' | 'footer';
  brand?: string;
  title?: string;
  year?: string;
}

export function Logotype({
  variant = 'hero',
  brand = 'folio',
  title = 'Data Visualization',
  year = 'Template',
}: LogotypeProps) {
  return (
    <span className={`logotype logotype--${variant}`}>
      <span className="logotype-brand">{brand}</span>
      <span className="logotype-rule" />
      <span className="logotype-title">{title}</span>
      {year ? <span className="logotype-year">{year}</span> : null}
    </span>
  );
}
