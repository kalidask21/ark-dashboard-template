'use client';

import React, { useEffect, useRef } from 'react';
import { THEMES } from '@/data/folioData';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useReducedMotion } from '@/hooks/useChartLayout';

export interface ThemePanelProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

export function ThemePanel({ open, onClose, returnFocusRef }: ThemePanelProps) {
  const { theme, isDefault, statusMessage, storageAvailable, setTheme, resetTheme } = useTheme();
  const { hideTooltip } = useTooltip();
  const reducedMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const resetBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      hideTooltip();
      const ae = document.activeElement;
      if (ae && ae !== document.body && ae !== document.documentElement && ae instanceof HTMLElement) {
        lastFocusRef.current = ae;
      } else {
        lastFocusRef.current = returnFocusRef?.current ?? null;
      }
      document.documentElement.classList.add('panel-open');
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => {
        dialog.classList.add('is-open');
        const checked = dialog.querySelector<HTMLInputElement>('.theme-radio:checked');
        checked?.focus({ preventScroll: true });
      });
    } else if (dialog.open) {
      dialog.classList.remove('is-open');
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (dialog.open) dialog.close();
        document.documentElement.classList.remove('panel-open');
        const target =
          lastFocusRef.current &&
          lastFocusRef.current !== document.body &&
          document.contains(lastFocusRef.current)
            ? lastFocusRef.current
            : returnFocusRef?.current;
        target?.focus();
      };
      const onEnd = (e: TransitionEvent) => {
        if (e.target !== dialog) return;
        dialog.removeEventListener('transitionend', onEnd);
        finish();
      };
      dialog.addEventListener('transitionend', onEnd);
      const timer = window.setTimeout(() => {
        dialog.removeEventListener('transitionend', onEnd);
        finish();
      }, reducedMotion ? 140 : 300);
      return () => {
        window.clearTimeout(timer);
        dialog.removeEventListener('transitionend', onEnd);
      };
    }
  }, [open, hideTooltip, reducedMotion, returnFocusRef]);

  return (
    <dialog
      ref={dialogRef}
      id="themePanel"
      className="theme-panel"
      aria-labelledby="themePanelTitle"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== dialogRef.current || !innerRef.current) return;
        const rect = innerRef.current.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Tab' || !dialogRef.current) return;
        const checked =
          dialogRef.current.querySelector<HTMLInputElement>('.theme-radio:checked') ??
          dialogRef.current.querySelector<HTMLInputElement>('.theme-radio');
        const lastEl = resetBtnRef.current?.disabled ? checked : resetBtnRef.current;
        if (e.shiftKey) {
          if (document.activeElement === closeBtnRef.current && lastEl) {
            e.preventDefault();
            lastEl.focus();
          }
        } else if (document.activeElement === lastEl && closeBtnRef.current) {
          e.preventDefault();
          closeBtnRef.current.focus();
        }
      }}
    >
      <div className="theme-panel-inner" id="themePanelInner" ref={innerRef}>
        <div className="theme-panel-band">
          <div className="theme-panel-band-left">
            <span className="band-folio num">CP</span>
            <h2 id="themePanelTitle">Control panel</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="band-btn"
            id="themePanelClose"
            onClick={onClose}
          >
            <span>Close</span>
            <span className="band-close-x" aria-hidden="true" />
          </button>
        </div>

        <div className="theme-panel-body">
          <p className="mono-meta">Colour theme</p>
          <p className="theme-panel-lede">
            Recolours every page, chart and control. Layout stays the same.
          </p>
          <fieldset className="theme-list" id="themeList">
            <legend className="sr-only">Colour theme</legend>
            {THEMES.map((t) => (
              <label className="theme-opt" key={t.id}>
                <input
                  type="radio"
                  name="theme"
                  value={t.id}
                  className="theme-radio"
                  checked={theme === t.id}
                  onChange={() => setTheme(t.id)}
                />
                <span className="theme-opt-body">
                  <span
                    className="theme-swatch"
                    data-swatch={t.id}
                    aria-hidden="true"
                  >
                    <span className="sw-band" />
                    <span className="sw-mid">
                      <span className="sw-line" />
                      <span className="sw-bars">
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>
                    <span className="sw-ramp">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </span>
                  <span className="theme-opt-text">
                    <span className="theme-opt-name">{t.name}</span>
                    <span className="theme-opt-desc">{t.desc}</span>
                  </span>
                  <span className="theme-opt-mark" aria-hidden="true" />
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="theme-panel-footer">
          <button
            ref={resetBtnRef}
            type="button"
            className="seg-btn"
            id="themeReset"
            disabled={isDefault}
            aria-disabled={isDefault}
            onClick={resetTheme}
          >
            Reset to default
          </button>
          <span className="mono-meta" id="themeStorageNote">
            {storageAvailable ? 'Synced via Server Action' : 'Saved for session'}
          </span>
        </div>
        <p id="themeStatus" role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </p>
      </div>
    </dialog>
  );
}
