'use client';

import React from 'react';

export interface GridOverlayProps {
  visible: boolean;
}

export function GridOverlay({ visible }: GridOverlayProps) {
  return (
    <div
      className={`grid-overlay${visible ? ' is-on' : ''}`}
      id="gridOverlay"
      aria-hidden="true"
    >
      <div className="grid-overlay-inner">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div className="grid-overlay-col" key={idx} />
        ))}
      </div>
    </div>
  );
}
