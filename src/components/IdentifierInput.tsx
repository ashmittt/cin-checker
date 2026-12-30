import {
  AlertCircle,
  Building2,
  ChevronDown,
  FileText,
  Landmark,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, RefObject } from 'react';
import {
  CIN_EXPECTED_LENGTH,
  ERROR_SAMPLE_IDENTIFIERS,
  SAMPLE_IDENTIFIERS,
} from '../lib/cinData';
import type { SampleIdentifier } from '../types/identifier';

function renderSampleIcon(sample: SampleIdentifier) {
  const cls = 'h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400';

  switch (sample.id) {
    case 'listed-cin':
      return <Landmark aria-hidden="true" className={cls} />;
    case 'unlisted-cin':
      return <Building2 aria-hidden="true" className={cls} />;
    case 'valid-llpin':
    default:
      return <FileText aria-hidden="true" className={cls} />;
  }
}

interface IdentifierInputProps {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  activeSampleValue: string | null;
  pulseKey: number;
  readyPulseKey: number;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onClear: () => void;
  onSelectSample: (sample: SampleIdentifier) => void;
}

export function IdentifierInput({
  inputRef,
  value,
  activeSampleValue,
  pulseKey,
  readyPulseKey,
  onChange,
  onSubmit,
  onClear,
  onSelectSample,
}: IdentifierInputProps) {
  const [errorMenuOpen, setErrorMenuOpen] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const [isReadyPulsing, setIsReadyPulsing] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pulseKey === 0) return;
    setIsPulsing(false);
    const id = window.requestAnimationFrame(() => setIsPulsing(true));
    return () => window.cancelAnimationFrame(id);
  }, [pulseKey]);

  useEffect(() => {
    if (readyPulseKey === 0) return;
    setIsReadyPulsing(false);
    const id = window.requestAnimationFrame(() => setIsReadyPulsing(true));
    return () => window.cancelAnimationFrame(id);
  }, [readyPulseKey]);

  const trimmedLength = value.trim().length;
  const rawLength = value.length;
  const isOverLength = trimmedLength > CIN_EXPECTED_LENGTH;

  const isErrorSampleActive = ERROR_SAMPLE_IDENTIFIERS.some(
    (s) => s.value === activeSampleValue
  );

  useEffect(() => {
    if (!errorMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setErrorMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setErrorMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [errorMenuOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  const handlePickErrorSample = (sample: SampleIdentifier) => {
    setErrorMenuOpen(false);
    onSelectSample(sample);
  };

  return (
    <div className="w-full">
      <label
        htmlFor="identifier-input"
        className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100"
      >
        Enter a CIN or LLPIN
      </label>

      <form
        onSubmit={handleSubmit}
        onAnimationEnd={() => setIsPulsing(false)}
        noValidate
        className={`rounded-2xl border border-slate-300 bg-white p-2 shadow-sm transition-colors focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/15 dark:border-slate-700 dark:bg-[#111827] dark:focus-within:border-brand-400 dark:focus-within:ring-brand-400/20 ${
          isPulsing ? 'invalid-submit-pulse' : ''
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none ml-3 h-4.5 w-4.5 shrink-0 text-slate-500 dark:text-slate-400"
            />
            <input
              ref={inputRef}
              id="identifier-input"
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="e.g. L17110MH1973PLC019786 or AAA-1234"
              aria-describedby="identifier-format-hint"
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-[15px] font-medium tracking-wide text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:outline-none sm:text-base dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            {value.length === 0 ? (
              <kbd
                aria-hidden="true"
                className="pointer-events-none mr-2 hidden h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-slate-50 font-mono text-[11px] font-semibold text-slate-500 [@media(hover:hover)_and_(pointer:fine)]:sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              >
                /
              </kbd>
            ) : (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear input"
                className="mr-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:mr-1.5 sm:h-8.5 sm:w-8.5 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-brand-400"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            onAnimationEnd={() => setIsReadyPulsing(false)}
            className={`inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-700 active:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:w-auto sm:px-6 dark:bg-brand-500 dark:hover:bg-brand-400 dark:active:bg-brand-600 dark:focus-visible:outline-brand-400 ${
              isReadyPulsing ? 'check-btn-pulse' : ''
            }`}
          >
            Check Code
          </button>
        </div>
      </form>

      {/* Live character counter + format hint */}
      <div
        id="identifier-format-hint"
        className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-xs font-medium text-slate-700 dark:text-slate-300"
      >
        <span>
          Accepts{' '}
          <strong className="font-semibold text-slate-900 dark:text-white">
            CIN
          </strong>{' '}
          (21 chars) or{' '}
          <strong className="font-semibold text-slate-900 dark:text-white">
            LLPIN
          </strong>{' '}
          (7–8 chars)
        </span>
        <span
          className={`tabular-nums font-semibold ${
            isOverLength
              ? 'text-amber-700 dark:text-amber-400'
              : trimmedLength === CIN_EXPECTED_LENGTH
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-700 dark:text-slate-300'
          }`}
        >
          {trimmedLength} / {CIN_EXPECTED_LENGTH} chars
          {rawLength !== trimmedLength && (
            <span className="ml-1 font-normal text-slate-600 dark:text-slate-400">
              ({rawLength} raw)
            </span>
          )}
        </span>
      </div>

      {/* Single clean sample row: horizontally scrollable chips on mobile + safe Test Errors dropdown */}
      <div className="print-hidden mt-5 flex items-center gap-2">
        <div className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto">
          <span className="mr-0.5 shrink-0 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Try sample:
          </span>

          {SAMPLE_IDENTIFIERS.map((sample) => {
            const isSelected = activeSampleValue === sample.value;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-0 dark:focus-visible:outline-brand-400 ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600/20 dark:border-brand-400 dark:bg-brand-600/25 dark:text-brand-200 dark:ring-brand-400/25'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-brand-500 hover:bg-brand-50/70 hover:text-brand-800 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-brand-400 dark:hover:bg-brand-600/15 dark:hover:text-brand-200'
                }`}
              >
                {renderSampleIcon(sample)}
                {sample.label}
              </button>
            );
          })}
        </div>

        {/* Compact Test Errors dropdown / popover (outside overflow-x so it never clips) */}
        <div ref={menuContainerRef} className="relative shrink-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setErrorMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={errorMenuOpen}
            className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-0 dark:focus-visible:outline-brand-400 ${
              isErrorSampleActive || errorMenuOpen
                ? 'border-rose-500 bg-rose-50 text-rose-800 ring-1 ring-rose-500/20 dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-200 dark:ring-rose-400/25'
                : 'border-slate-300 bg-white text-slate-800 hover:border-rose-400 hover:bg-rose-50/60 hover:text-rose-800 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-rose-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-200'
            }`}
          >
            <AlertCircle
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400"
            />
            <span className="hidden sm:inline">Test Errors</span>
            <span className="sm:hidden">Errors</span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                errorMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {errorMenuOpen && (
              <motion.div
                role="menu"
                aria-label="Invalid test samples"
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 z-30 mt-2 w-[min(calc(100vw-2rem),21rem)] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-300 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-[#111827] dark:shadow-black/40"
              >
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Invalid test cases
                </div>
                <div className="space-y-0.5">
                  {ERROR_SAMPLE_IDENTIFIERS.map((sample) => {
                    const isSelected = activeSampleValue === sample.value;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handlePickErrorSample(sample)}
                        className={`flex min-h-[44px] w-full cursor-pointer flex-col items-start justify-center rounded-lg px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600 sm:min-h-0 dark:focus-visible:outline-brand-400 ${
                          isSelected
                            ? 'bg-rose-50 text-rose-900 dark:bg-rose-500/20 dark:text-rose-100'
                            : 'text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex w-full items-center justify-between gap-2 text-xs font-semibold">
                          <span>{sample.label}</span>
                          {isSelected && (
                            <span className="shrink-0 rounded bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-rose-900 dark:bg-rose-500/30 dark:text-rose-200">
                              Active
                            </span>
                          )}
                        </span>
                        {sample.description && (
                          <span className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                            {sample.description}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
