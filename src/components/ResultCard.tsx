import { Check, CheckCircle2, Copy, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { ValidCinResult, ValidLlpinResult } from '../types/identifier';

interface ResultCardProps {
  result: ValidCinResult | ValidLlpinResult;
}

const SEGMENT_TONE_CLASSES: string[] = [
  'bg-indigo-50 text-indigo-800 border-indigo-200',
  'bg-slate-50 text-slate-800 border-slate-200',
  'bg-sky-50 text-sky-800 border-sky-200',
  'bg-violet-50 text-violet-800 border-violet-200',
  'bg-emerald-50 text-emerald-800 border-emerald-200',
  'bg-slate-50 text-slate-800 border-slate-200',
];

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

  const handleCopy = async () => {
    const ok = await copyText(result.normalized);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const isCin = result.status === 'valid_cin';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-emerald-100 bg-emerald-50/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-emerald-900 sm:text-[15px]">
              {isCin ? 'Valid CIN Format' : 'Valid LLPIN Format'}
            </h2>
            <p className="mt-0.5 text-xs text-emerald-800/80">
              {isCin
                ? 'All 6 segments of this 21-character Corporate Identity Number are structurally valid.'
                : 'Matches the MCA Limited Liability Partnership Identification Number (XXX-XXXX) format.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-lg border border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:self-auto"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Code
            </>
          )}
        </button>
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        {/* Normalized code display */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Normalized Identifier
          </span>
          {result.wasTrimmedOrUppercased && (
            <span className="text-[11px] font-medium text-indigo-600">
              Auto-trimmed &amp; uppercased
            </span>
          )}
        </div>

        {isCin ? (
          <>
            {/* Segmented visual strip */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {result.segments.map((seg, idx) => (
                <div
                  key={seg.key}
                  className={`flex flex-col items-center rounded-lg border px-2.5 py-2 ${
                    SEGMENT_TONE_CLASSES[idx] ?? SEGMENT_TONE_CLASSES[1]
                  }`}
                >
                  <span className="font-mono text-sm font-semibold tracking-wider sm:text-[15px]">
                    {seg.value}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium opacity-75">
                    {seg.shortLabel}
                  </span>
                </div>
              ))}
            </div>

            {/* Segment detail cards */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {result.segments.map((seg) => (
                <div
                  key={seg.key}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">
                      {seg.label}
                    </span>
                    <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                      {seg.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">
                    {seg.decoded}
                  </p>
                  {seg.description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {seg.description}
                    </p>
                  )}
                  {seg.note && (
                    <p className="mt-1.5 text-[11px] font-medium text-indigo-700">
                      {seg.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Normalized LLPIN visual breakdown */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex flex-col items-center rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-indigo-900">
                <span className="font-mono text-base font-semibold tracking-wider sm:text-lg">
                  {result.prefix}
                </span>
                <span className="mt-0.5 text-[10px] font-medium opacity-75">
                  3 Letters
                </span>
              </div>
              <span
                aria-hidden="true"
                className="font-mono text-lg font-semibold text-slate-400"
              >
                -
              </span>
              <div className="flex flex-col items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-emerald-900">
                <span className="font-mono text-base font-semibold tracking-wider sm:text-lg">
                  {result.digits}
                </span>
                <span className="mt-0.5 text-[10px] font-medium opacity-75">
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
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Alphabetical Prefix
                  </span>
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                    {result.prefix}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  3-letter alphabetical series
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Sequential uppercase letter series issued by the MCA when assigning LLPINs.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Numeric Serial
                  </span>
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                    {result.digits}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  4-digit sequential number
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Hyphen is optional during input ({result.prefix}
                  {result.digits} and {result.normalized} are equivalent).
                </p>
              </div>
            </div>
          </>
        )}

        {/* Subtle format verification disclaimer */}
        <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <p>
            This validates identifier syntax and decoded attributes locally. It does not query live MCA21 filing status or strike-off records.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
