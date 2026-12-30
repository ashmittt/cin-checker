import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CIN_EXPECTED_LENGTH,
  LLPIN_MAX_LENGTH,
  LLPIN_MIN_LENGTH,
} from '../lib/cinData';
import type { InvalidResult } from '../types/identifier';

interface ErrorBreakdownProps {
  result: InvalidResult;
}

function formatCharRange(start: number, end: number): string {
  return start + 1 === end ? `${start + 1}` : `${start + 1}–${end}`;
}

export function ErrorBreakdown({ result }: ErrorBreakdownProps) {
  // 1. Calm neutral state for empty submit
  if (result.kind === 'empty') {
    return (
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        aria-live="polite"
        className="rounded-2xl border border-slate-300 bg-white px-4 py-4 shadow-sm sm:px-6 dark:border-slate-700 dark:bg-[#111827]"
      >
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {result.summary}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
              {result.hint}
            </p>
          </div>
        </div>
      </motion.section>
    );
  }

  // 2. Very long input (50–200+ chars)
  if (result.kind === 'too_long') {
    const showRawDiff = result.rawLength !== result.normalizedLength;
    return (
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        aria-live="polite"
        className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-[#111827]"
      >
        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 px-4 py-4 sm:px-6 dark:border-slate-800">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Too Long
          </span>
          <span className="text-xs font-medium text-slate-700 tabular-nums dark:text-slate-300">
            {result.normalizedLength} trimmed
            {showRawDiff ? ` (${result.rawLength} raw)` : ''} · Expected{' '}
            {CIN_EXPECTED_LENGTH} (CIN) or {LLPIN_MIN_LENGTH}–{LLPIN_MAX_LENGTH} (LLPIN)
          </span>
        </div>

        <div className="px-4 py-5 sm:px-6">
          <div className="max-h-28 overflow-y-auto rounded-xl border border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-[#0F172A]">
            <p className="break-all font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              <span className="rounded bg-amber-200/80 px-0.5 text-slate-950 dark:bg-amber-500/30 dark:text-amber-100">
                {result.normalized.slice(0, CIN_EXPECTED_LENGTH)}
              </span>
              <span className="text-rose-700 dark:text-rose-400">
                {result.normalized.slice(CIN_EXPECTED_LENGTH)}
              </span>
            </p>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
            {result.hint}
          </p>
        </div>
      </motion.section>
    );
  }

  // 3. Segment-level CIN error, LLPIN format error, or short/unrecognized input
  const hasCinSegments =
    result.kind === 'cin_segment_error' &&
    result.segments &&
    result.segments.length > 0;

  return (
    <motion.section
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-[#111827]"
    >
      <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 px-4 py-4 sm:px-6 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 dark:border-rose-700/70 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          Invalid Format
        </span>
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          {result.summary}
        </span>
      </div>

      <div className="px-4 py-5 sm:px-6">
        {hasCinSegments && result.segments && (
          <div className="mb-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Segment Inspection
            </span>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {result.segments.map((seg) => (
                <div key={seg.key} className="flex min-w-0 flex-col items-center">
                  <div
                    className={`relative flex w-full flex-col items-center rounded-lg border px-2 py-2 ${
                      seg.valid
                        ? 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300'
                        : 'border-rose-400 bg-rose-50 text-rose-900 ring-1 ring-rose-400/60 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-200 dark:ring-rose-500/40'
                    }`}
                  >
                    {!seg.valid && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white shadow-xs dark:bg-rose-500"
                      >
                        <X className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className={`font-mono text-sm font-semibold tracking-wider sm:text-[15px] ${
                        seg.valid
                          ? ''
                          : 'underline decoration-rose-600 decoration-2 underline-offset-4 dark:decoration-rose-400'
                      }`}
                    >
                      {seg.value}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold">
                      {seg.shortLabel}
                    </span>
                  </div>
                  <span
                    className={`mt-1 font-mono text-[10px] font-medium tabular-nums ${
                      seg.valid
                        ? 'text-slate-500 dark:text-slate-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {formatCharRange(seg.start, seg.end)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.errors.length > 0 ? (
          <ul className="space-y-2.5">
            {result.errors.map((err) => (
              <li
                key={`${err.key}-${err.start}`}
                className="rounded-xl border border-rose-200 border-l-[3px] border-l-rose-600 bg-rose-50/45 p-4 dark:border-rose-800/70 dark:border-l-rose-400 dark:bg-rose-950/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-rose-900 dark:text-rose-200">
                    {err.label}
                  </span>
                  <span className="rounded-md border border-rose-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-rose-800 dark:border-rose-700 dark:bg-rose-950/70 dark:text-rose-200">
                    {err.value}
                  </span>
                </div>
                <p className="mt-1.5 min-w-0 text-[13px] leading-relaxed text-slate-800 [overflow-wrap:anywhere] dark:text-slate-200">
                  {err.reason}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0F172A]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Entered Value
              </span>
              <span className="text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                {result.normalizedLength} char
                {result.normalizedLength === 1 ? '' : 's'}
                {result.rawLength !== result.normalizedLength &&
                  ` (${result.rawLength} raw)`}
              </span>
            </div>
            <p className="mt-1.5 break-all font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {result.normalized}
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
              {result.hint}
            </p>
          </div>
        )}
      </div>
    </motion.section>
  );
}
