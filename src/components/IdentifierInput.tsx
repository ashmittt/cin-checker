import { Search, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { CIN_EXPECTED_LENGTH, SAMPLE_IDENTIFIERS } from '../lib/cinData';
import type { SampleIdentifier } from '../types/identifier';

interface IdentifierInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onClear: () => void;
  onSelectSample: (sample: SampleIdentifier) => void;
}

export function IdentifierInput({
  value,
  onChange,
  onSubmit,
  onClear,
  onSelectSample,
}: IdentifierInputProps) {
  const trimmedLength = value.trim().length;
  const rawLength = value.length;
  const isOverLength = trimmedLength > CIN_EXPECTED_LENGTH;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition-colors focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none ml-3 h-4.5 w-4.5 shrink-0 text-slate-400"
            />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="e.g. L17110MH1973PLC019786 or AAA-1234"
              aria-label="Enter 21-character CIN or LLPIN"
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-[15px] font-medium tracking-wide text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none sm:text-base"
            />
            {value.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear input"
                className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:h-11 sm:px-6"
          >
            Check Code
          </button>
        </div>
      </form>

      {/* Live character counter + format hint */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-xs text-slate-500">
        <span>
          Accepts <strong className="font-medium text-slate-700">CIN</strong> (21 chars) or{' '}
          <strong className="font-medium text-slate-700">LLPIN</strong> (7–8 chars)
        </span>
        <span
          className={`tabular-nums font-medium ${
            isOverLength
              ? 'text-amber-700'
              : trimmedLength === CIN_EXPECTED_LENGTH
                ? 'text-emerald-700'
                : 'text-slate-500'
          }`}
        >
          {trimmedLength} / {CIN_EXPECTED_LENGTH} chars
          {rawLength !== trimmedLength && (
            <span className="ml-1 font-normal text-slate-400">
              ({rawLength} raw)
            </span>
          )}
        </span>
      </div>

      {/* One-click sample chips */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-slate-400">Try sample:</span>
        {SAMPLE_IDENTIFIERS.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => onSelectSample(sample)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              sample.variant === 'valid'
                ? 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:bg-rose-50/60 hover:text-rose-700'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                sample.variant === 'valid' ? 'bg-emerald-500' : 'bg-rose-400'
              }`}
            />
            {sample.label}
          </button>
        ))}
      </div>
    </div>
  );
}
