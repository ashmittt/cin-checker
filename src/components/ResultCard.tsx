import { Check, CheckCircle2, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type {
  CinSegmentKey,
  ValidCinResult,
  ValidLlpinResult,
} from '../types/identifier';

interface ResultCardProps {
  result: ValidCinResult | ValidLlpinResult;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ResultCard({ result }: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [activeSegment, setActiveSegment] = useState<CinSegmentKey | null>(null);

  const handleCopy = async () => {
    const ok = await copyText(result.normalized);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const toggleSegment = (key: CinSegmentKey) => {
    setActiveSegment((prev) => (prev === key ? null : key));
  };

  const isCin = result.status === 'valid_cin';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Crisp neutral header with compact emerald status badge */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {isCin ? 'Valid CIN' : 'Valid LLPIN'}
          </span>
          <span className="text-xs text-slate-500">
            {isCin ? '6-segment MCA format' : 'MCA XXX-XXXX format'}
          </span>
          {result.wasTrimmedOrUppercased && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              Auto-normalized
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-8.5 shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:self-auto"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-500" />
              Copy Code
            </>
          )}
        </button>
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        {isCin ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Segment Breakdown
              </span>
              <span className="text-[11px] text-slate-400">
                Hover or tap a segment to inspect
              </span>
            </div>

            {/* Interactive neutral monochrome segment strip */}
            <div
              className="mt-2.5 flex flex-wrap gap-1.5"
              onMouseLeave={() => setActiveSegment(null)}
            >
              {result.segments.map((seg) => {
                const isActive = activeSegment === seg.key;
                return (
                  <button
                    key={seg.key}
                    type="button"
                    onMouseEnter={() => setActiveSegment(seg.key)}
                    onFocus={() => setActiveSegment(seg.key)}
                    onBlur={() => setActiveSegment(null)}
                    onClick={() => toggleSegment(seg.key)}
                    aria-pressed={isActive}
                    className={`flex cursor-pointer flex-col items-center rounded-lg border px-2.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:px-3 ${
                      isActive
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-mono text-sm font-semibold tracking-wider sm:text-[15px]">
                      {seg.value}
                    </span>
                    <span
                      className={`mt-0.5 text-[10px] font-medium ${
                        isActive ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {seg.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 2-column decoded detail grid */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {result.segments.map((seg) => {
                const isActive = activeSegment === seg.key;
                return (
                  <div
                    key={seg.key}
                    onMouseEnter={() => setActiveSegment(seg.key)}
                    onMouseLeave={() => setActiveSegment(null)}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isActive
                        ? 'border-indigo-400 bg-indigo-50/30 ring-2 ring-indigo-500/10'
                        : 'border-slate-200/80 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-medium text-slate-500">
                        {seg.label}
                      </span>
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                          isActive
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-slate-50 text-slate-900'
                        }`}
                      >
                        {seg.value}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {seg.decoded}
                      </p>
                      {seg.meta && (
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                          {seg.meta}
                        </span>
                      )}
                    </div>

                    {seg.description && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {seg.description}
                      </p>
                    )}
                    {seg.note && (
                      <p className="mt-1 text-[11px] font-medium text-slate-600">
                        {seg.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Normalized Identifier
            </span>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-900">
                <span className="font-mono text-base font-semibold tracking-wider sm:text-lg">
                  {result.prefix}
                </span>
                <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                  3 Letters
                </span>
              </div>
              <span
                aria-hidden="true"
                className="font-mono text-lg font-medium text-slate-300"
              >
                -
              </span>
              <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-900">
                <span className="font-mono text-base font-semibold tracking-wider sm:text-lg">
                  {result.digits}
                </span>
                <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                  4 Digits
                </span>
              </div>
            </div>

            {result.normalizedSeparatorNote && (
              <p className="mt-3 text-xs font-medium text-indigo-700">
                {result.normalizedSeparatorNote}
              </p>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Alphabetical Prefix
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                    {result.prefix}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  3-letter series
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Sequential uppercase letters assigned by MCA.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Numeric Serial
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                    {result.digits}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  4-digit serial
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {result.prefix}
                  {result.digits} and {result.normalized} are equivalent.
                </p>
              </div>
            </div>
          </>
        )}

        <p className="mt-5 border-t border-slate-100 pt-3.5 text-[11px] text-slate-400">
          Syntax verified locally. Check MCA21 for live filing or strike-off status.
        </p>
      </div>
    </motion.section>
  );
}
