import { Clock, ShieldCheck, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ErrorBreakdown } from './components/ErrorBreakdown';
import { IdentifierInput } from './components/IdentifierInput';
import { ResultCard } from './components/ResultCard';
import { parseIdentifier } from './lib/cinParser';
import type { IdentifierResult, SampleIdentifier } from './types/identifier';

interface RecentCheckItem {
  value: string;
  kind: 'CIN' | 'LLPIN';
  meta?: string;
}

const RECENT_STORAGE_KEY = 'filesure_cin_recent_checks_v1';
const MAX_RECENT_ITEMS = 5;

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

export function App() {
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState<IdentifierResult | null>(null);
  const [recentChecks, setRecentChecks] = useState<RecentCheckItem[]>(() =>
    loadRecentChecks()
  );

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

    setRecentChecks((prev) => [
      entry,
      ...prev.filter((item) => item.value !== entry.value),
    ].slice(0, MAX_RECENT_ITEMS));
  };

  const runCheck = (raw: string) => {
    const parsed = parseIdentifier(raw);
    setResult(parsed);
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
  };

  const handleSelectSample = (sample: SampleIdentifier) => {
    setInputValue(sample.value);
    runCheck(sample.value);
  };

  const handleSelectRecent = (value: string) => {
    setInputValue(value);
    runCheck(value);
  };

  const handleClearRecent = () => {
    setRecentChecks([]);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-slate-900">
      {/* Minimal authoritative top bar */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold tracking-tight text-white">
              FS
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-slate-900">
                FileSure
              </span>
              <span className="hidden text-xs font-medium text-slate-300 sm:inline">
                /
              </span>
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                CIN &amp; LLPIN Checker
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Client-side only
          </span>
        </div>
      </header>

      {/* Main workspace */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            CIN &amp; LLPIN Checker
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            Decode Indian CINs and LLPINs locally—built for CAs, lawyers, and founders.
          </p>
        </motion.div>

        <div className="mt-7 sm:mt-8">
          <IdentifierInput
            value={inputValue}
            onChange={handleChange}
            onSubmit={runCheck}
            onClear={handleClear}
            onSelectSample={handleSelectSample}
          />
        </div>

        {/* Lightweight Recent Checks strip */}
        <AnimatePresence initial={false}>
          {recentChecks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3.5"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Clock className="h-3 w-3" />
                Recent:
              </span>
              {recentChecks.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleSelectRecent(item.value)}
                  className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <span className="truncate font-mono font-medium">
                    {item.value}
                  </span>
                  {item.meta && (
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {item.meta}
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClearRecent}
                aria-label="Clear recent checks"
                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Trash2 className="h-3 w-3" />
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-5 py-7 text-center sm:px-6"
              >
                <p className="text-sm font-medium text-slate-700">
                  Enter a CIN or LLPIN above to inspect its structure
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Spaces and lowercase letters are normalized automatically.
                </p>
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
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Minimal footer */}
      <footer className="border-t border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-3xl flex-col gap-1.5 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Syntax verified locally. Check MCA21 for live filing status.</span>
          <span className="font-mono text-[11px] text-slate-400">
            CIN: 21 chars · LLPIN: XXX-XXXX
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
