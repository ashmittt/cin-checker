import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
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
        className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-xs sm:px-6"
      >
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-indigo-600" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {result.summary}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{result.hint}</p>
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
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 px-4 py-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Too Long
          </span>
          <span className="text-xs text-slate-600 tabular-nums">
            {result.normalizedLength} trimmed
            {showRawDiff ? ` (${result.rawLength} raw)` : ''} · Expected{' '}
            {CIN_EXPECTED_LENGTH} (CIN) or {LLPIN_MIN_LENGTH}–{LLPIN_MAX_LENGTH} (LLPIN)
          </span>
        </div>

        <div className="px-4 py-5 sm:px-6">
          <div className="max-h-28 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="break-all font-mono text-xs leading-relaxed text-slate-700">
              <span className="rounded bg-amber-200/70 px-0.5 text-slate-900">
                {result.normalized.slice(0, CIN_EXPECTED_LENGTH)}
              </span>
              <span className="text-rose-700">
                {result.normalized.slice(CIN_EXPECTED_LENGTH)}
              </span>
            </p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 px-4 py-4 sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          Invalid Format
        </span>
        <span className="text-xs text-slate-600">{result.summary}</span>
      </div>

      <div className="px-4 py-5 sm:px-6">
        {hasCinSegments && result.segments && (
          <div className="mb-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Segment Inspection
            </span>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {result.segments.map((seg) => (
                <div
                  key={seg.key}
                  className={`flex flex-col items-center rounded-lg border px-2.5 py-2 sm:px-3 ${
                    seg.valid
                      ? 'border-slate-200 bg-slate-50 text-slate-500'
                      : 'border-rose-300 bg-rose-50 text-rose-800 ring-1 ring-rose-300/60'
                  }`}
                >
                  <span
                    className={`font-mono text-sm font-semibold tracking-wider sm:text-[15px] ${
                      seg.valid
                        ? ''
                        : 'underline decoration-rose-500 decoration-2 underline-offset-4'
                    }`}
                  >
                    {seg.value}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium opacity-80">
                    {seg.shortLabel}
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
                className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-rose-900">
                    {err.label}
                  </span>
                  <span className="rounded-md border border-rose-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-rose-700">
                    {err.value}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {err.reason}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Entered Value
              </span>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {result.normalizedLength} char
                {result.normalizedLength === 1 ? '' : 's'}
                {result.rawLength !== result.normalizedLength &&
                  ` (${result.rawLength} raw)`}
              </span>
            </div>
            <p className="mt-1.5 break-all font-mono text-sm font-medium text-slate-800">
              {result.normalized}
            </p>
            <p className="mt-2 text-xs text-slate-500">{result.hint}</p>
          </div>
        )}
      </div>
    </motion.section>
  );
}
