'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { TooltipData } from '@/types/folio';

interface TooltipContextValue {
  showTooltip: (
    owner: Element | null,
    data: TooltipData,
    pointerEvent?: { clientX: number; clientY: number }
  ) => void;
  hideTooltip: () => void;
}

const TooltipContext = createContext<TooltipContextValue>({
  showTooltip: () => {},
  hideTooltip: () => {},
});

export function useTooltip(): TooltipContextValue {
  return useContext(TooltipContext);
}

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  const ttRef = useRef<HTMLDivElement | null>(null);
  const activeOwnerRef = useRef<Element | null>(null);
  const [visible, setVisible] = useState(false);
  const [content, setContent] = useState<TooltipData>({ cat: '', val: '', sub: '' });
  const [liveText, setLiveText] = useState('');

  const hideTooltip = useCallback(() => {
    if (activeOwnerRef.current) {
      activeOwnerRef.current.removeAttribute('aria-describedby');
      activeOwnerRef.current = null;
    }
    setVisible(false);
  }, []);

  const positionTooltip = useCallback(
    (owner: Element | null, pointerEvent?: { clientX: number; clientY: number }) => {
      const tt = ttRef.current;
      if (!tt) return;

      const pad = 12;
      const rect = tt.getBoundingClientRect();
      let x = 16;
      let y = 56;

      if (pointerEvent && typeof pointerEvent.clientX === 'number') {
        x = pointerEvent.clientX + 16;
        y = pointerEvent.clientY + 16;
        if (x + rect.width > window.innerWidth - pad) {
          x = pointerEvent.clientX - rect.width - 16;
        }
        if (y + rect.height > window.innerHeight - pad) {
          y = pointerEvent.clientY - rect.height - 16;
        }
      } else if (owner) {
        const or = owner.getBoundingClientRect();
        x = or.left + or.width / 2 - rect.width / 2;
        y = or.top - rect.height - 10;
        if (y < 48) y = or.bottom + 10;
      }

      const maxX = Math.max(pad, window.innerWidth - rect.width - pad);
      const maxY = Math.max(48, window.innerHeight - rect.height - pad);
      const cx = Math.max(pad, Math.min(x, maxX));
      const cy = Math.max(48, Math.min(y, maxY));

      tt.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;
    },
    []
  );

  const showTooltip = useCallback(
    (
      owner: Element | null,
      data: TooltipData,
      pointerEvent?: { clientX: number; clientY: number }
    ) => {
      if (activeOwnerRef.current && activeOwnerRef.current !== owner) {
        activeOwnerRef.current.removeAttribute('aria-describedby');
      }
      activeOwnerRef.current = owner;
      if (owner) {
        owner.setAttribute('aria-describedby', 'tt');
      }
      setContent(data);
      setVisible(true);
      setLiveText([data.cat, data.val, data.sub].filter(Boolean).join('. '));

      requestAnimationFrame(() => {
        positionTooltip(owner, pointerEvent);
      });
    },
    [positionTooltip]
  );

  useEffect(() => {
    const onScroll = () => hideTooltip();
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        activeOwnerRef.current &&
        target &&
        !activeOwnerRef.current.contains(target) &&
        ttRef.current &&
        !ttRef.current.contains(target)
      ) {
        hideTooltip();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [hideTooltip]);

  return (
    <TooltipContext.Provider value={{ showTooltip, hideTooltip }}>
      {children}
      <div
        ref={ttRef}
        role="tooltip"
        id="tt"
        hidden={!visible}
        className={visible ? 'is-visible' : undefined}
      >
        <div className="tt-cat">{content.cat}</div>
        <div className="tt-val">{content.val}</div>
        <div className="tt-sub">{content.sub}</div>
      </div>
      <div className="sr-only" id="liveRegion" aria-live="polite">
        {liveText}
      </div>
    </TooltipContext.Provider>
  );
}
