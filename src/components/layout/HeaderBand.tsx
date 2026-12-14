'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { SectionMeta } from '@/types/folio';
import { Logotype } from '@/components/ui/Logotype';
import { useReducedMotion } from '@/hooks/useChartLayout';

export interface HeaderBandProps {
  sections: SectionMeta[];
  activeIndex: number;
  scrollProgress: number;
  onJumpTo: (index: number) => void;
  isPanelOpen: boolean;
  onTogglePanel: () => void;
  isMobileMenuOpen: boolean;
  onSetMobileMenuOpen: (open: boolean) => void;
  themeButtonRef?: React.RefObject<HTMLButtonElement | null>;
  mobileToggleRef?: React.RefObject<HTMLButtonElement | null>;
}

export function HeaderBand({
  sections,
  activeIndex,
  scrollProgress,
  onJumpTo,
  isPanelOpen,
  onTogglePanel,
  isMobileMenuOpen,
  onSetMobileMenuOpen,
  themeButtonRef,
  mobileToggleRef,
}: HeaderBandProps) {
  const reducedMotion = useReducedMotion();
  const bandRef = useRef<HTMLElement | null>(null);
  const bandInnerRef = useRef<HTMLDivElement | null>(null);
  const current = sections[activeIndex] ?? sections[0];
  const [displayedTitle, setDisplayedTitle] = useState(current.short);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (current.short === displayedTitle) return;
    if (reducedMotion) {
      setDisplayedTitle(current.short);
      return;
    }
    setFading(true);
    const t = window.setTimeout(() => {
      setDisplayedTitle(current.short);
      setFading(false);
    }, 90);
    return () => window.clearTimeout(t);
  }, [current.short, displayedTitle, reducedMotion]);

  // Responsive 768-1023px band overflow check
  useEffect(() => {
    const bandEl = bandRef.current;
    const bandInner = bandInnerRef.current;
    if (!bandEl || !bandInner) return;

    const fitBand = () => {
      bandEl.classList.remove('band--hide-label', 'band--hide-folio');
      const vw = window.innerWidth;
      if (vw >= 768 && vw <= 1023) {
        if (bandInner.scrollWidth > bandInner.clientWidth) {
          bandEl.classList.add('band--hide-label');
        }
        if (bandInner.scrollWidth > bandInner.clientWidth) {
          bandEl.classList.add('band--hide-folio');
        }
      }
    };

    const ro = new ResizeObserver(() => requestAnimationFrame(fitBand));
    ro.observe(bandInner);
    const onResize = () => requestAnimationFrame(fitBand);
    window.addEventListener('resize', onResize, { passive: true });
    fitBand();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const circleX = activeIndex * 24 + 2;

  return (
    <>
      <header className="band" role="banner" ref={bandRef}>
        <div className="band-inner" ref={bandInnerRef}>
          <div className="band-left">
            <span className="band-folio num" id="bandFolioLeft">
              {current.folioL}
            </span>
            <span
              className={`band-running${fading ? ' is-fading' : ''}`}
              id="bandTitle"
            >
              {displayedTitle}
            </span>
          </div>

          <div className="band-logo-wrap" aria-hidden="true">
            <Logotype variant="band" />
          </div>

          <div className="band-right">
            <nav
              className="pager-nav"
              aria-label="Sections"
              aria-keyshortcuts="j k 1 2 3 4 5 6 7 8 9 0 g Escape"
            >
              <span className="pager-label">Section</span>
              <ol className="pager-list pager-desktop" id="pagerList">
                <span
                  className="pager-circle"
                  id="pagerCircle"
                  aria-hidden="true"
                  style={{ transform: `translate3d(${circleX}px, 0, 0)` }}
                />
                {sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      className="pager-link"
                      href={`#${sec.id}`}
                      aria-label={`Section ${idx + 1}: ${sec.short}`}
                      aria-current={idx === activeIndex ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onJumpTo(idx);
                      }}
                    >
                      {sec.num}
                    </a>
                  </li>
                ))}
              </ol>

              <div className="pager-mobile">
                <button
                  type="button"
                  className="pager-step"
                  aria-label="Previous section"
                  onClick={() => onJumpTo(Math.max(0, activeIndex - 1))}
                >
                  ←
                </button>
                <button
                  ref={mobileToggleRef}
                  type="button"
                  className="pager-toggle"
                  aria-expanded={isMobileMenuOpen}
                  aria-controls="pagerMenu"
                  onClick={() => onSetMobileMenuOpen(!isMobileMenuOpen)}
                >
                  Section <span className="num">{current.num}</span> / {sections.length}
                </button>
                <button
                  type="button"
                  className="pager-step"
                  aria-label="Next section"
                  onClick={() => onJumpTo(Math.min(sections.length - 1, activeIndex + 1))}
                >
                  →
                </button>
              </div>
            </nav>

            <span className="band-folio num" id="bandFolioRight">
              {current.folioR}
            </span>
            <span className="band-sep" aria-hidden="true" />
            <Link href="/storybook" className="band-btn" aria-label="Open Component Storybook">
              <span>Storybook</span>
            </Link>
            <button
              ref={themeButtonRef}
              type="button"
              className="band-btn"
              id="themePanelBtn"
              aria-expanded={isPanelOpen}
              aria-controls="themePanel"
              aria-haspopup="dialog"
              onClick={onTogglePanel}
            >
              <span className="band-btn-glyph" aria-hidden="true" />
              <span className="band-btn-label">Control panel</span>
            </button>
          </div>
        </div>
        <div
          className="scroll-progress"
          id="scrollProgress"
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
        />
      </header>

      <div className="pager-dropdown" id="pagerMenu" hidden={!isMobileMenuOpen}>
        <ol>
          {sections.map((sec, idx) => (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onSetMobileMenuOpen(false);
                  onJumpTo(idx);
                }}
              >
                <span className="num">{sec.num}</span>
                <span>{sec.short}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
