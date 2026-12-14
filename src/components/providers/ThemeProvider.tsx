'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import {
  DEFAULT_THEME,
  isValidThemeId,
  THEME_COOKIE_NAME,
  THEMES,
} from '@/data/folioData';
import type { ThemeId } from '@/types/folio';
import { resetThemeAction, setThemeAction } from '@/app/actions';

interface ThemeContextValue {
  theme: ThemeId;
  isDefault: boolean;
  isPending: boolean;
  statusMessage: string;
  storageAvailable: boolean;
  setTheme: (id: ThemeId) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  isDefault: true,
  isPending: false,
  statusMessage: '',
  storageAvailable: true,
  setTheme: () => {},
  resetTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function ThemeProvider({
  initialTheme = DEFAULT_THEME,
  children,
}: {
  initialTheme?: ThemeId;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeId>(initialTheme);
  const [statusMessage, setStatusMessage] = useState('');
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [isPending, startTransition] = useTransition();
  const fadeTimerRef = useRef<number | null>(null);

  const syncThemeMeta = useCallback(() => {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) return;
    const bandColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--band')
      .trim();
    if (bandColor) {
      themeMeta.setAttribute('content', bandColor);
    }
  }, []);

  const applyDomTheme = useCallback(
    (nextTheme: ThemeId, announce: boolean) => {
      document.documentElement.dataset.theme = nextTheme;
      setThemeState(nextTheme);
      syncThemeMeta();

      const themeObj = THEMES.find((t) => t.id === nextTheme) || THEMES[0];
      if (announce) {
        setStatusMessage(`Theme: ${themeObj.name}`);
      }
      document.dispatchEvent(
        new CustomEvent('folio:themechange', { detail: { id: nextTheme } })
      );
    },
    [syncThemeMeta]
  );

  // Check localStorage availability & hydrate if user had a local preference prior to cookie
  useEffect(() => {
    let ok = true;
    try {
      const testKey = 'folio.theme.test';
      localStorage.setItem(testKey, '1');
      localStorage.removeItem(testKey);
      const saved = localStorage.getItem(THEME_COOKIE_NAME);
      if (isValidThemeId(saved) && saved !== initialTheme && initialTheme === DEFAULT_THEME) {
        applyDomTheme(saved, false);
      } else {
        document.documentElement.dataset.theme = initialTheme;
        syncThemeMeta();
      }
    } catch {
      ok = false;
    }
    setStorageAvailable(ok);
  }, [applyDomTheme, initialTheme, syncThemeMeta]);

  const runVisualTransition = useCallback(
    (nextTheme: ThemeId, announce: boolean) => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        applyDomTheme(nextTheme, announce);
        return;
      }

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => unknown;
      };
      if (typeof docWithTransition.startViewTransition === 'function') {
        try {
          docWithTransition.startViewTransition(() => applyDomTheme(nextTheme, announce));
          return;
        } catch {
          // Fall back to class-based transition below
        }
      }

      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      document.documentElement.classList.add('theme-fading');
      applyDomTheme(nextTheme, announce);
      fadeTimerRef.current = window.setTimeout(() => {
        document.documentElement.classList.remove('theme-fading');
      }, 450);
    },
    [applyDomTheme]
  );

  const setTheme = useCallback(
    (id: ThemeId) => {
      if (!isValidThemeId(id) || id === theme) return;
      runVisualTransition(id, true);

      try {
        localStorage.setItem(THEME_COOKIE_NAME, id);
      } catch {
        setStorageAvailable(false);
      }

      startTransition(() => {
        void setThemeAction(id).catch(() => {
          // Safe fallback in standalone Storybook without Next.js server runtime
        });
      });
    },
    [runVisualTransition, theme]
  );

  const resetTheme = useCallback(() => {
    if (theme === DEFAULT_THEME) return;
    runVisualTransition(DEFAULT_THEME, true);

    try {
      localStorage.removeItem(THEME_COOKIE_NAME);
    } catch {
      setStorageAvailable(false);
    }

    startTransition(() => {
      void resetThemeAction().catch(() => {
        // Safe fallback in standalone Storybook without Next.js server runtime
      });
    });
  }, [runVisualTransition, theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDefault: theme === DEFAULT_THEME,
        isPending,
        statusMessage,
        storageAvailable,
        setTheme,
        resetTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
