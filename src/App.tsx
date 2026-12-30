import { Clock, Info, Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { ErrorBreakdown } from './components/ErrorBreakdown';
import { IdentifierInput } from './components/IdentifierInput';
import { ResultCard } from './components/ResultCard';
import {
  ERROR_SAMPLE_IDENTIFIERS,
  SAMPLE_IDENTIFIERS,
} from './lib/cinData';
import { normalizeInput, parseIdentifier } from './lib/cinParser';
import type { IdentifierResult, SampleIdentifier } from './types/identifier';

type Theme = 'light' | 'dark';

interface RecentCheckItem {
  value: string;
  kind: 'CIN' | 'LLPIN';
  meta?: string;
}

const THEME_STORAGE_KEY = 'filesure_cin_theme_v1';
const RECENT_STORAGE_KEY = 'filesure_cin_recent_checks_v1';
const MAX_RECENT_ITEMS = 5;

function loadInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function loadRecentChecks(): RecentCheckItem[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentCheckItem =>
          item &&
          typeof item.value === 'string' &&
          (item.kind === 'CIN' || item.kind === 'LLPIN')
      )
      .slice(0, MAX_RECENT_ITEMS);
  } catch {
    return [];
  }
}

/** Minimal geometric mark echoing FileSure's grid identity */
function FileSureMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="26"
        height="26"
        rx="6"
        className="fill-brand-600 dark:fill-brand-500"
      />
      <rect x="6" y="6" width="4" height="4" rx="1" fill="white" />
      <rect x="12" y="6" width="8" height="4" rx="1" fill="white" fillOpacity="0.9" />
      <rect x="6" y="12" width="4" height="8" rx="1" fill="white" fillOpacity="0.9" />
      <rect x="12" y="12" width="5" height="3.5" rx="0.8" fill="white" />
    </svg>
  );
}

const CIN_BLUEPRINT_SLOTS = [
  { placeholder: 'L/U', range: '1' },
  { placeholder: '5 digits', range: '2–6' },
  { placeholder: 'State', range: '7–8' },
  { placeholder: 'Year', range: '9–12' },
  { placeholder: 'Type', range: '13–15' },
  { placeholder: '6 digits', range: '16–21' },
] as const;

export function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme>(() => loadInitialTheme());
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState<IdentifierResult | null>(null);
  const [invalidPulseKey, setInvalidPulseKey] = useState(0);
  const [readyPulseKey, setReadyPulseKey] = useState(0);
  const [recentChecks, setRecentChecks] = useState<RecentCheckItem[]>(() =>
    loadRecentChecks()
  );

  // Desktop-only rAF cursor tracking for the hero ambient sheen & + grid (zero React re-renders)
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!canHover.matches || reducedMotion.matches) return;

    let frameId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const flushPosition = () => {
      frameId = null;
      const layer = heroLayerRef.current;
      if (!layer) return;
      layer.style.setProperty('--mouse-x', `${lastX}px`);
      layer.style.setProperty('--mouse-y', `${lastY}px`);
      layer.style.setProperty('--cursor-active', '1');
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      lastX = event.clientX;
      lastY = event.clientY + window.scrollY;
      if (frameId === null) {
        frameId = window.requestAnimationFrame(flushPosition);
      }
    };

    const handlePointerLeave = () => {
      heroLayerRef.current?.style.setProperty('--cursor-active', '0');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  // Sync `.dark` class before paint and persist preference
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or privacy-mode restrictions
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RECENT_STORAGE_KEY,
        JSON.stringify(recentChecks)
      );
    } catch {
      // Ignore storage quota or privacy-mode restrictions
    }
  }, [recentChecks]);

  const handleToggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme: Theme = theme === 'light' ? 'dark' : 'light';

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => {
        ready: Promise<void>;
      };
    };

    if (!doc.startViewTransition || prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x =
      event.clientX > 0 && event.clientY > 0
        ? event.clientX
        : rect.left + rect.width / 2;
    const y =
      event.clientX > 0 && event.clientY > 0
        ? event.clientY
        : rect.top + rect.height / 2;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        document.documentElement.classList.toggle('dark', nextTheme === 'dark');
        setTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Ignore aborted transition animations
      });
  };

  const recordRecentCheck = (parsed: IdentifierResult) => {
    if (parsed.status === 'invalid') return;

    const entry: RecentCheckItem =
      parsed.status === 'valid_cin'
        ? {
            value: parsed.normalized,
            kind: 'CIN',
            meta: parsed.segments.find((s) => s.key === 'stateCode')?.value,
          }
        : {
            value: parsed.normalized,
            kind: 'LLPIN',
          };

    setRecentChecks((prev) =>
      [entry, ...prev.filter((item) => item.value !== entry.value)].slice(
        0,
        MAX_RECENT_ITEMS
      )
    );
  };

  const runCheck = (raw: string) => {
    const parsed = parseIdentifier(raw);
    setResult(parsed);
    if (parsed.status === 'invalid' && parsed.kind !== 'empty') {
      setInvalidPulseKey((k) => k + 1);
    }
    recordRecentCheck(parsed);
  };

  const handleChange = (nextValue: string) => {
    setInputValue(nextValue);
    if (result !== null) {
      setResult(null);
    }
  };

  const handleClear = () => {
    setInputValue('');
    setResult(null);
    inputRef.current?.focus();
  };

  const handleCheckAnother = () => {
    setInputValue('');
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  const handleSelectSample = (sample: SampleIdentifier) => {
    setInputValue(sample.value);
    setResult(null);
    setReadyPulseKey((k) => k + 1);
    inputRef.current?.focus();
  };

  const handleSelectRecent = (value: string) => {
    setInputValue(value);
    runCheck(value);
  };

  const handleClearRecent = () => {
    setRecentChecks([]);
  };

  const normalizedInput = normalizeInput(inputValue);
  const activeSampleValue =
    [...SAMPLE_IDENTIFIERS, ...ERROR_SAMPLE_IDENTIFIERS].find(
      (s) => s.value === normalizedInput
    )?.value ?? null;

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#0B0F19] dark:text-slate-100">
      {/* Subtle FileSure multi-stop ambient wash, + grid & desktop cursor spotlight */}
      <div
        ref={heroLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] overflow-hidden"
      >
        <div className="hero-ambient-wash absolute inset-0" />
        <div className="hero-plus-grid absolute inset-0" />
        <div className="hero-cursor-sheen absolute inset-0" />
        <div className="hero-plus-grid-lit absolute inset-0" />
      </div>

      {/* Minimal authoritative top bar */}
      <header className="relative z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-xs dark:border-slate-800/80 dark:bg-[#0B0F19]/80">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <FileSureMark />
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
                FileSure
              </span>
              <span className="hidden text-xs font-medium text-slate-400 sm:inline dark:text-slate-600">
                /
              </span>
              <span className="hidden text-xs font-medium text-slate-700 sm:inline dark:text-slate-300">
                CIN &amp; LLPIN Checker
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Client-side only</span>
              <span className="sm:hidden">Local</span>
            </span>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Switch to dark mode'
                  : 'Switch to light mode'
              }
              title={
                theme === 'light'
                  ? 'Switch to dark mode'
                  : 'Switch to light mode'
              }
              className="inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-700 dark:hover:text-white dark:focus-visible:outline-brand-400"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main workspace */}
      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-9 sm:px-6 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-slate-900 sm:text-4xl dark:text-white">
            CIN &amp; LLPIN{' '}
            <span className="text-brand-600 dark:text-brand-400">Checker.</span>
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
            Decode Indian CINs and LLPINs locally—built for CAs, lawyers, and founders.
          </p>
        </motion.div>

        <div className="mt-7 sm:mt-8">
          <IdentifierInput
            inputRef={inputRef}
            value={inputValue}
            activeSampleValue={activeSampleValue}
            pulseKey={invalidPulseKey}
            readyPulseKey={readyPulseKey}
            onChange={handleChange}
            onSubmit={runCheck}
            onClear={handleClear}
            onSelectSample={handleSelectSample}
          />
        </div>

        {/* Tidy single-row Recent Checks strip */}
        <AnimatePresence initial={false}>
          {recentChecks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="mt-5 flex items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800"
            >
              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                Recent:
              </span>
              <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {recentChecks.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSelectRecent(item.value)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 transition-colors hover:border-brand-500 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-brand-400 dark:hover:text-brand-200 dark:focus-visible:outline-brand-400"
                  >
                    <span className="font-mono font-medium whitespace-nowrap">
                      {item.value}
                    </span>
                    {item.meta && (
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.meta}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleClearRecent}
                aria-label="Clear recent checks"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-brand-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6">
          <AnimatePresence mode="wait">
            {result === null ? (
              <motion.div
                key="neutral-prompt"
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="rounded-2xl border border-dashed border-slate-300 bg-white/85 px-5 py-7 text-center sm:px-6 dark:border-slate-700 dark:bg-[#111827]/75"
              >
                <div
                  aria-label="21-character CIN format blueprint"
                  className="flex flex-wrap items-start justify-center gap-2"
                >
                  {CIN_BLUEPRINT_SLOTS.map((slot) => (
                    <div key={slot.range} className="flex flex-col items-center">
                      <span className="rounded-lg border border-dashed border-slate-300 bg-slate-50/80 px-3 py-2 font-mono text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
                        {slot.placeholder}
                      </span>
                      <span className="mt-1 font-mono text-[10px] font-medium text-slate-400 tabular-nums dark:text-slate-500">
                        {slot.range}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : result.status === 'invalid' ? (
              <ErrorBreakdown
                key={`error-${result.kind}-${result.normalized}`}
                result={result}
              />
            ) : (
              <ResultCard
                key={`valid-${result.status}-${result.normalized}`}
                result={result}
                onCheckAnother={handleCheckAnother}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Single clean footer strip with bordered DISCLAIMER box */}
      <footer className="relative z-10 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B0F19]">
        <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/85 px-4 py-3.5 text-xs leading-relaxed text-amber-950 shadow-xs dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-100">
            <Info
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
            />
            <p>
              <strong className="font-bold tracking-wide text-amber-950 dark:text-amber-200">
                DISCLAIMER:
              </strong>{' '}
              This tool validates code format locally in your browser—no data leaves your device. It does not check live MCA21 filing, active, or strike-off status.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>FileSure CIN &amp; LLPIN Checker</span>
            <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
              CIN: 21 chars · LLPIN: XXX-XXXX
            </span>
          </div>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}

export default App;
