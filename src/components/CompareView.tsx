import { AlertCircle, CheckCircle2, Equal, RotateCcw, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import type { FormEvent, PointerEvent } from 'react';
import { useEffect, useState } from 'react';
import { COMPARE_SAMPLE_PAIRS, pickRandomPair } from '../lib/cinData';
import { parseIdentifier } from '../lib/cinParser';
import type {
  CinSegmentKey,
  IdentifierResult,
  ValidCinResult,
  ValidLlpinResult,
} from '../types/identifier';

interface CompareRowSpec {
  key: CinSegmentKey;
  label: string;
}

const CIN_COMPARE_ROWS: CompareRowSpec[] = [
  { key: 'listingStatus', label: 'Listing Status' },
  { key: 'nicCode', label: 'NIC / Industry Division' },
  { key: 'stateCode', label: 'State / UT' },
  { key: 'incorporationYear', label: 'Incorporation Year' },
  { key: 'companyType', label: 'Company Type' },
  { key: 'registrationNumber', label: 'Registration Number' },
];

function formatCellValue(
  result: IdentifierResult,
  rowKey: CinSegmentKey
): { primary: string; secondary?: string; comparable?: string } {
  if (result.status === 'invalid') {
    return {
      primary: result.kind === 'empty' ? '—' : 'Invalid',
      secondary: result.summary,
    };
  }

  if (result.status === 'valid_llpin') {
    if (rowKey === 'companyType') {
      return {
        primary: 'LLP (LLPIN)',
        secondary: result.normalized,
        comparable: 'LLP',
      };
    }
    if (rowKey === 'registrationNumber') {
      return {
        primary: result.digits,
        secondary: `Prefix ${result.prefix}`,
        comparable: result.digits,
      };
    }
    return { primary: 'N/A for LLPIN', comparable: 'N/A' };
  }

  const seg = result.segments.find((s) => s.key === rowKey);
  if (!seg) return { primary: '—' };

  if (rowKey === 'incorporationYear') {
    return {
      primary: seg.decoded,
      secondary: seg.meta,
      comparable: seg.value,
    };
  }

  if (rowKey === 'registrationNumber') {
    return {
      primary: seg.value,
      comparable: seg.value,
    };
  }

  return {
    primary: seg.decoded,
    secondary: seg.value,
    comparable: seg.value,
  };
}

function StatusPill({ result }: { result: IdentifierResult }) {
  if (result.status === 'invalid') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800 dark:border-rose-700/70 dark:bg-rose-950/60 dark:text-rose-300">
        <XCircle className="h-3 w-3 shrink-0" />
        {result.kind === 'empty' ? 'Empty' : 'Invalid'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-700/70 dark:bg-emerald-950/60 dark:text-emerald-300">
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      Valid Format
    </span>
  );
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

function formatHeaderCode(result: IdentifierResult): string {
  if (result.status === 'valid_cin' || result.status === 'valid_llpin') {
    return result.normalized;
  }
  return result.normalized || 'Not provided';
}

export function CompareView() {
  const [leftInput, setLeftInput] = useState('');
  const [rightInput, setRightInput] = useState('');
  const [readyPulseKey, setReadyPulseKey] = useState(0);
  const [isReadyPulsing, setIsReadyPulsing] = useState(false);
  const [comparison, setComparison] = useState<{
    left: IdentifierResult;
    right: IdentifierResult;
  } | null>(null);

  useEffect(() => {
    if (readyPulseKey === 0) return;
    setIsReadyPulsing(false);
    const id = window.requestAnimationFrame(() => setIsReadyPulsing(true));
    return () => window.cancelAnimationFrame(id);
  }, [readyPulseKey]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setComparison({
      left: parseIdentifier(leftInput),
      right: parseIdentifier(rightInput),
    });
  };

  const handleClear = () => {
    setLeftInput('');
    setRightInput('');
    setComparison(null);
  };

  const handleFillSamplePair = () => {
    const pair = pickRandomPair(COMPARE_SAMPLE_PAIRS, leftInput, rightInput);
    setLeftInput(pair.a);
    setRightInput(pair.b);
    setComparison(null);
    setReadyPulseKey((k) => k + 1);
  };

  const canShowSegmentTable =
    comparison !== null &&
    (comparison.left.status !== 'invalid' ||
      comparison.right.status !== 'invalid');

  return (
    <div className="w-full space-y-6">
      <form onSubmit={handleSubmit} noValidate className="print-hidden space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label
              htmlFor="compare-input-a"
              className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Entity A (CIN or LLPIN)
            </label>
            <input
              id="compare-input-a"
              type="text"
              value={leftInput}
              onChange={(e) => {
                setLeftInput(e.target.value);
                if (comparison) setComparison(null);
              }}
              placeholder="e.g. L17110MH1973PLC019786"
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 font-mono text-sm font-medium tracking-wide text-slate-900 shadow-xs transition-colors placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15 focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-brand-400 dark:focus:ring-brand-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="compare-input-b"
              className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Entity B (CIN or LLPIN)
            </label>
            <input
              id="compare-input-b"
              type="text"
              value={rightInput}
              onChange={(e) => {
                setRightInput(e.target.value);
                if (comparison) setComparison(null);
              }}
              placeholder="e.g. U62013MH2023PTC411571"
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 font-mono text-sm font-medium tracking-wide text-slate-900 shadow-xs transition-colors placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15 focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-brand-400 dark:focus:ring-brand-400/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleFillSamplePair}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-brand-500 hover:bg-brand-50/70 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-0 sm:px-3 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-brand-400 dark:hover:bg-brand-600/15 dark:hover:text-brand-200"
          >
            Try sample pair
          </button>

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            {(leftInput || rightInput || comparison) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:h-10 sm:min-h-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            <button
              type="submit"
              onAnimationEnd={() => setIsReadyPulsing(false)}
              className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-700 active:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:h-10 sm:min-h-0 sm:flex-none dark:bg-brand-500 dark:hover:bg-brand-400 dark:active:bg-brand-600 dark:focus-visible:outline-brand-400 ${
                isReadyPulsing ? 'check-btn-pulse' : ''
              }`}
            >
              Compare Codes
            </button>
          </div>
        </div>
      </form>

      {comparison && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onPointerMove={updateCardSpotlight}
          className="spotlight-card print-card overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-[#111827]"
        >
          {/* Header with both codes & statuses */}
          <div className="grid grid-cols-1 gap-3 border-b border-slate-200 px-4 py-4 sm:grid-cols-2 sm:px-6 dark:border-slate-800">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Entity A
                </span>
                <StatusPill result={comparison.left} />
              </div>
              <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900 dark:text-white">
                {formatHeaderCode(comparison.left)}
              </p>
            </div>

            <div className="min-w-0 border-t border-slate-200 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Entity B
                </span>
                <StatusPill result={comparison.right} />
              </div>
              <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900 dark:text-white">
                {formatHeaderCode(comparison.right)}
              </p>
            </div>
          </div>

          {canShowSegmentTable ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                    <th className="px-4 py-2.5 sm:px-6">Field</th>
                    <th className="px-4 py-2.5">Entity A</th>
                    <th className="px-4 py-2.5">Entity B</th>
                    <th className="px-4 py-2.5 text-right sm:px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {CIN_COMPARE_ROWS.map((row) => {
                    const leftCell = formatCellValue(comparison.left, row.key);
                    const rightCell = formatCellValue(comparison.right, row.key);

                    const bothValid =
                      comparison.left.status !== 'invalid' &&
                      comparison.right.status !== 'invalid';
                    const isMatch =
                      bothValid &&
                      leftCell.comparable !== undefined &&
                      leftCell.comparable === rightCell.comparable;
                    const isDiff = bothValid && !isMatch;

                    return (
                      <tr
                        key={row.key}
                        className={
                          isDiff
                            ? 'bg-amber-50/60 dark:bg-amber-950/25'
                            : 'bg-white dark:bg-[#111827]'
                        }
                      >
                        <td className="px-4 py-3 font-semibold text-slate-800 sm:px-6 dark:text-slate-200">
                          {row.label}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {leftCell.primary}
                          </p>
                          {leftCell.secondary && (
                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                              {leftCell.secondary}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {rightCell.primary}
                          </p>
                          {rightCell.secondary && (
                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                              {rightCell.secondary}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right align-top sm:px-6">
                          {isMatch ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <Equal className="h-3 w-3" />
                              Match
                            </span>
                          ) : isDiff ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                              Differs
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-4 py-5 text-xs text-slate-700 sm:px-6 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="space-y-1">
                  <p>
                    <strong>Entity A:</strong>{' '}
                    {comparison.left.status === 'invalid'
                      ? comparison.left.summary
                      : (comparison.left as ValidCinResult | ValidLlpinResult)
                          .normalized}
                  </p>
                  <p>
                    <strong>Entity B:</strong>{' '}
                    {comparison.right.status === 'invalid'
                      ? comparison.right.summary
                      : (comparison.right as ValidCinResult | ValidLlpinResult)
                          .normalized}
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.section>
      )}
    </div>
  );
}
