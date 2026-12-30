import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { PointerEvent } from 'react';
import type {
  CinSegmentKey,
  ValidCinResult,
  ValidLlpinResult,
} from '../types/identifier';

interface ResultCardProps {
  result: ValidCinResult | ValidLlpinResult;
  copySummaryTrigger: number;
  onCheckAnother: () => void;
}

function buildPlainTextSummary(
  result: ValidCinResult | ValidLlpinResult
): string {
  if (result.status === 'valid_llpin') {
    return [
      `LLPIN: ${result.normalized}`,
      'Status: Valid Format (LLPIN)',
      `Alphabetical Prefix: ${result.prefix}`,
      `Numeric Serial: ${result.digits}`,
      'Note: Format check only; verify live status on MCA21.',
    ].join('\n');
  }

  const getSeg = (key: CinSegmentKey) =>
    result.segments.find((s) => s.key === key);

  const listing = getSeg('listingStatus');
  const nic = getSeg('nicCode');
  const state = getSeg('stateCode');
  const year = getSeg('incorporationYear');
  const type = getSeg('companyType');
  const reg = getSeg('registrationNumber');

  return [
    `CIN: ${result.normalized}`,
    'Status: Valid Format (CIN)',
    listing ? `Listing Status: ${listing.decoded} (${listing.value})` : '',
    nic ? `Industry Sector: ${nic.decoded} (${nic.value})` : '',
    state ? `State / UT: ${state.decoded} (${state.value})` : '',
    year
      ? `Incorporation Year: ${year.decoded}${year.meta ? ` (${year.meta})` : ''}`
      : '',
    type ? `Company Type: ${type.decoded} (${type.value})` : '',
    reg ? `Registration Number: ${reg.value}` : '',
    'Note: Format check only; verify live status on MCA21.',
  ]
    .filter(Boolean)
    .join('\n');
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

function formatCharRange(start: number, end: number): string {
  return start + 1 === end ? `${start + 1}` : `${start + 1}–${end}`;
}

function updateCardSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    '--card-x',
    `${event.clientX - rect.left}px`
  );
  event.currentTarget.style.setProperty(
    '--card-y',
    `${event.clientY - rect.top}px`
  );
}

export function ResultCard({
  result,
  copySummaryTrigger,
  onCheckAnother,
}: ResultCardProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [activeSegment, setActiveSegment] = useState<CinSegmentKey | null>(null);

  const handleCopyCode = async () => {
    const ok = await copyText(result.normalized);
    if (ok) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleCopySummary = async () => {
    const ok = await copyText(buildPlainTextSummary(result));
    if (ok) {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    }
  };

  useEffect(() => {
    if (copySummaryTrigger === 0) return;
    void handleCopySummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copySummaryTrigger]);

  const toggleSegment = (key: CinSegmentKey) => {
    setActiveSegment((prev) => (prev === key ? null : key));
  };

  const isCin = result.status === 'valid_cin';

  return (
    <motion.section
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      onPointerMove={updateCardSpotlight}
      className="spotlight-card print-card overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-[#111827]"
    >
      {/* Crisp neutral header with compact emerald status badge */}
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-700/70 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            Valid Format
          </span>
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {isCin ? 'CIN · 6-segment structure' : 'LLPIN · XXX-XXXX structure'}
          </span>
          {result.wasTrimmedOrUppercased && (
            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Auto-normalized
            </span>
          )}
        </div>

        <div className="print-hidden flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-9 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-700 dark:focus-visible:outline-brand-400"
          >
            {copiedCode ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                Copy Code
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            title="Copy formatted summary (Ctrl/Cmd+Shift+C)"
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-brand-500 hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-9 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-brand-600/20 dark:hover:text-brand-200 dark:focus-visible:outline-brand-400"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Summary Copied
              </>
            ) : (
              <>
                <ClipboardList className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                Copy Summary
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print or save as PDF"
            title="Print or save as PDF"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:h-9 sm:w-9 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-700 dark:hover:text-white dark:focus-visible:outline-brand-400"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        {isCin ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Segment Breakdown
              </span>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Hover or tap a segment to inspect
              </span>
            </div>

            {/* Interactive neutral segment strip with char-position indices */}
            <div
              className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6"
              onMouseLeave={() => setActiveSegment(null)}
            >
              {result.segments.map((seg) => {
                const isActive = activeSegment === seg.key;
                return (
                  <div key={seg.key} className="flex min-w-0 flex-col items-center">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveSegment(seg.key)}
                      onFocus={() => setActiveSegment(seg.key)}
                      onBlur={() => setActiveSegment(null)}
                      onClick={() => toggleSegment(seg.key)}
                      aria-pressed={isActive}
                      className={`flex min-h-[44px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-0 dark:focus-visible:outline-brand-400 ${
                        isActive
                          ? 'border-brand-600 bg-brand-600 text-white shadow-xs dark:border-brand-400 dark:bg-brand-500 dark:text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-900 hover:border-brand-400 hover:bg-brand-50/60 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="font-mono text-sm font-semibold tracking-wider sm:text-[15px]">
                        {seg.value}
                      </span>
                      <span
                        className={`mt-0.5 text-[11px] font-semibold ${
                          isActive
                            ? 'text-brand-100'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {seg.shortLabel}
                      </span>
                    </button>
                    <span className="mt-1 font-mono text-[10px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {formatCharRange(seg.start, seg.end)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 2-column decoded detail grid */}
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {result.segments.map((seg) => {
                const isActive = activeSegment === seg.key;
                return (
                  <div
                    key={seg.key}
                    onMouseEnter={() => setActiveSegment(seg.key)}
                    onMouseLeave={() => setActiveSegment(null)}
                    onPointerMove={updateCardSpotlight}
                    className={`spotlight-card min-w-0 rounded-xl border p-4 transition-colors ${
                      isActive
                        ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/15 dark:border-brand-400 dark:bg-brand-600/15 dark:ring-brand-400/20'
                        : 'border-slate-300/90 bg-white dark:border-slate-700 dark:bg-[#0F172A]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {seg.label}
                      </span>
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                          isActive
                            ? 'border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-400/60 dark:bg-brand-600/25 dark:text-brand-200'
                            : 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {seg.value}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-semibold text-slate-900 dark:text-white">
                        {seg.decoded}
                      </p>
                      {seg.meta && (
                        <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800 tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {seg.meta}
                        </span>
                      )}
                    </div>

                    {seg.description && (
                      <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                        {seg.description}
                      </p>
                    )}
                    {seg.note && (
                      <p className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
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
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Normalized Identifier
            </span>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <div className="flex flex-col items-center rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                <span className="font-mono text-base font-semibold tracking-wider sm:text-lg">
                  {result.prefix}
                </span>
                <span className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  3 Letters
                </span>
              </div>
              <span
                aria-hidden="true"
                className="font-mono text-lg font-semibold text-slate-500 dark:text-slate-400"
              >
                -
              </span>
              <div className="flex flex-col items-center rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                <span className="font-mono text-base font-semibold tracking-wider sm:text-lg">
                  {result.digits}
                </span>
                <span className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  4 Digits
                </span>
              </div>
            </div>

            {result.normalizedSeparatorNote && (
              <p className="mt-3 text-xs font-semibold text-brand-700 dark:text-brand-300">
                {result.normalizedSeparatorNote}
              </p>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-300/90 bg-white p-4 dark:border-slate-700 dark:bg-[#0F172A]/60">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Alphabetical Prefix
                  </span>
                  <span className="rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
                    {result.prefix}
                  </span>
                </div>
                <p className="mt-2 text-[15px] font-semibold text-slate-900 dark:text-white">
                  3-letter series
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                  Sequential uppercase letters assigned by MCA.
                </p>
              </div>

              <div className="rounded-xl border border-slate-300/90 bg-white p-4 dark:border-slate-700 dark:bg-[#0F172A]/60">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Numeric Serial
                  </span>
                  <span className="rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
                    {result.digits}
                  </span>
                </div>
                <p className="mt-2 text-[15px] font-semibold text-slate-900 dark:text-white">
                  4-digit serial
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {result.prefix}
                  {result.digits} and {result.normalized} are equivalent.
                </p>
              </div>
            </div>
          </>
        )}

        {/* Clear action to reset and check another code */}
        <div className="print-hidden mt-5 flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onCheckAnother}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-brand-500 hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-0 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-brand-600/20 dark:hover:text-brand-200 dark:focus-visible:outline-brand-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Check another code
          </button>
        </div>
      </div>
    </motion.section>
  );
}
