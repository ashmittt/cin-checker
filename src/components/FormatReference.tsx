import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  FileText,
  Hash,
  Landmark,
  MapPin,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { COMPANY_TYPE_MAP, MIN_INCORPORATION_YEAR } from '../lib/cinData';

type RefTabId =
  | 'listing'
  | 'nic'
  | 'state'
  | 'year'
  | 'type'
  | 'reg'
  | 'llpin';

interface RefTabSpec {
  id: RefTabId;
  label: string;
  position: string;
  icon: ComponentType<{ className?: string }>;
  summary: string;
  examplePrefix: string;
  exampleHighlight: string;
  exampleSuffix: string;
  exampleCaption: string;
  codes?: { code: string; meaning: string }[];
  codesLabel?: string;
  mistake: string;
}

const EXAMPLE_CIN = 'L17110MH1973PLC019786';

const COMPANY_TYPE_LIST = Object.entries(COMPANY_TYPE_MAP).map(
  ([code, entry]) => ({
    code,
    meaning: entry.name,
  })
);

const REF_TABS: RefTabSpec[] = [
  {
    id: 'listing',
    label: 'Listing Status',
    position: 'Pos 1',
    icon: Landmark,
    summary:
      'The very first letter tells you whether the company’s shares are traded on a recognized Indian stock exchange such as the NSE or BSE.',
    examplePrefix: '',
    exampleHighlight: EXAMPLE_CIN.slice(0, 1),
    exampleSuffix: EXAMPLE_CIN.slice(1),
    exampleCaption: 'L indicates a publicly listed company.',
    codesLabel: 'Allowed values',
    codes: [
      { code: 'L', meaning: 'Listed on a recognized Indian stock exchange' },
      { code: 'U', meaning: 'Unlisted (private or unlisted public company)' },
    ],
    mistake:
      'Using another letter like "P" for Private. Every valid CIN starts strictly with L or U.',
  },
  {
    id: 'nic',
    label: 'Industry / NIC Code',
    position: 'Pos 2–6',
    icon: Briefcase,
    summary:
      'Five digits representing the company’s principal business activity under India’s official National Industrial Classification (NIC). This checker maps the first two digits (the division) to a plain-English sector.',
    examplePrefix: EXAMPLE_CIN.slice(0, 1),
    exampleHighlight: EXAMPLE_CIN.slice(1, 6),
    exampleSuffix: EXAMPLE_CIN.slice(6),
    exampleCaption: 'Division 17 maps to Textiles & Textile Products.',
    codesLabel: 'Common 2-digit divisions',
    codes: [
      { code: '62 / 72', meaning: 'IT, Software & Computer Services' },
      { code: '64 / 65', meaning: 'Financial Services & Insurance' },
      { code: '45', meaning: 'Construction & Infrastructure' },
      { code: '69', meaning: 'Legal & Accounting Activities' },
      { code: '85 / 86', meaning: 'Education & Healthcare' },
      { code: '17', meaning: 'Textiles & Textile Products' },
    ],
    mistake:
      'Assuming a company only operates in this sector forever. Businesses often diversify without changing their original CIN.',
  },
  {
    id: 'state',
    label: 'State / UT Code',
    position: 'Pos 7–8',
    icon: MapPin,
    summary:
      'A two-letter code identifying the Indian State or Union Territory where the company is registered with the Registrar of Companies.',
    examplePrefix: EXAMPLE_CIN.slice(0, 6),
    exampleHighlight: EXAMPLE_CIN.slice(6, 8),
    exampleSuffix: EXAMPLE_CIN.slice(8),
    exampleCaption: 'MH stands for Maharashtra (state only, not city).',
    codesLabel: 'Notable & legacy codes accepted',
    codes: [
      { code: 'TG / TS', meaning: 'Telangana (TS is legacy/transitional)' },
      { code: 'CT / CG', meaning: 'Chhattisgarh (CG is alternate/legacy)' },
      { code: 'OR / OD', meaning: 'Odisha (OD is alternate)' },
      { code: 'UR / UT', meaning: 'Uttarakhand (UT is legacy Uttaranchal)' },
      { code: 'DN / DD', meaning: 'Pre-merger UT codes (merged in 2020)' },
      { code: 'LA', meaning: 'Ladakh' },
    ],
    mistake:
      'Expecting MH or TN to tell you the exact city. States with multiple Registrar of Companies offices (e.g., Mumbai/Pune or Chennai/Coimbatore) share one state code.',
  },
  {
    id: 'year',
    label: 'Incorporation Year',
    position: 'Pos 9–12',
    icon: Calendar,
    summary: `The 4-digit calendar year when the company was formally incorporated. Valid years run from ${MIN_INCORPORATION_YEAR} (India’s first Joint Stock Companies Act) up to the current year.`,
    examplePrefix: EXAMPLE_CIN.slice(0, 8),
    exampleHighlight: EXAMPLE_CIN.slice(8, 12),
    exampleSuffix: EXAMPLE_CIN.slice(12),
    exampleCaption: 'Incorporated in 1973.',
    mistake:
      'Entering a 2-digit year (like 23 instead of 2023) or a year in the future—both will fail format checks.',
  },
  {
    id: 'type',
    label: 'Company Type',
    position: 'Pos 13–15',
    icon: Building2,
    summary:
      'A three-letter ownership/structure code assigned by the Ministry of Corporate Affairs to classify the legal entity type.',
    examplePrefix: EXAMPLE_CIN.slice(0, 12),
    exampleHighlight: EXAMPLE_CIN.slice(12, 15),
    exampleSuffix: EXAMPLE_CIN.slice(15),
    exampleCaption: 'PLC denotes a Public Limited Company.',
    codesLabel: 'All 12 supported MCA codes',
    codes: COMPANY_TYPE_LIST,
    mistake:
      'Typing "PVT" instead of "PTC" for a Private Limited Company, or "LLP" inside a CIN (LLPs use a separate LLPIN format).',
  },
  {
    id: 'reg',
    label: 'Registration Number',
    position: 'Pos 16–21',
    icon: Hash,
    summary:
      'A six-digit sequential registration number issued by the Registrar of Companies when the entity is incorporated, padded with leading zeros where needed.',
    examplePrefix: EXAMPLE_CIN.slice(0, 15),
    exampleHighlight: EXAMPLE_CIN.slice(15, 21),
    exampleSuffix: '',
    exampleCaption: '6-digit serial number (keep the leading zero).',
    mistake:
      'Dropping leading zeros (e.g., entering 19786 instead of 019786), which breaks the exact 21-character length.',
  },
  {
    id: 'llpin',
    label: 'LLPIN Format',
    position: '7–8 chars',
    icon: FileText,
    summary:
      'Limited Liability Partnerships do not receive a 21-character CIN. Instead, the MCA issues an LLPIN consisting of 3 uppercase letters, an optional hyphen, and 4 digits.',
    examplePrefix: '',
    exampleHighlight: 'AAA-1234',
    exampleSuffix: '',
    exampleCaption: 'Normalized to XXX-XXXX (hyphen optional on input).',
    codesLabel: 'Accepted input variations',
    codes: [
      { code: 'AAA-1234', meaning: 'Standard MCA hyphenated format' },
      { code: 'AAA1234', meaning: 'No hyphen (auto-formatted on check)' },
      { code: 'aaa – 1234', meaning: 'Lowercase, spaces, or en/em-dash cleaned' },
    ],
    mistake:
      'Confusing an LLPIN with a CIN or placing digits in the 3-letter prefix (e.g., AB1-1234).',
  },
];

export function FormatReference() {
  const [activeId, setActiveId] = useState<RefTabId>('listing');
  const activeTab = REF_TABS.find((t) => t.id === activeId) ?? REF_TABS[0];

  return (
    <section
      aria-labelledby="format-reference-heading"
      className="print-hidden mt-16 sm:mt-20"
    >
      {/* Section header */}
      <div className="mb-6">
        <span className="inline-block text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-300">
          Reference Guide
        </span>
        <h2
          id="format-reference-heading"
          className="mt-1.5 text-xl font-bold tracking-[-0.025em] text-slate-900 sm:text-2xl dark:text-white"
        >
          Every character in a CIN tells a{' '}
          <span className="text-brand-600 dark:text-brand-400">story.</span>
        </h2>
        <p className="mt-1.5 max-w-xl text-sm text-slate-700 dark:text-slate-300">
          Select any segment below to understand what it represents and what common mistakes to avoid.
        </p>
      </div>

      {/* Two-column tabbed layout (horizontal chips on mobile/tablet, sidebar at lg:) */}
      <div className="overflow-hidden rounded-2xl border border-slate-300/90 bg-white shadow-sm dark:border-slate-700 dark:bg-[#111827]">
        <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr]">
          {/* Horizontal scrollable strip on <lg, vertical sidebar on lg+ */}
          <div
            role="tablist"
            aria-label="CIN and LLPIN segments"
            className="no-scrollbar flex flex-row gap-1 overflow-x-auto border-b border-slate-200 p-2 lg:flex-col lg:overflow-x-visible lg:border-r lg:border-b-0 lg:p-2.5 dark:border-slate-800"
          >
            {REF_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(tab.id)}
                  className={`relative flex min-h-[44px] shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600 lg:min-h-0 lg:w-full dark:focus-visible:outline-brand-400 ${
                    isActive
                      ? 'bg-purple-50 text-purple-800 dark:bg-purple-500/15 dark:text-purple-200'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-full bg-brand-600 dark:bg-brand-400"
                    />
                  )}
                  <span className="flex items-center gap-2">
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive
                          ? 'text-brand-600 dark:text-brand-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    {tab.label}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                      isActive
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-500/25 dark:text-purple-200'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {tab.position}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right detail panel */}
          <div className="min-w-0 p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                    {activeTab.label}
                  </h3>
                  <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-purple-800 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-200">
                    {activeTab.position}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeTab.summary}
                </p>

                {/* Highlighted example slice */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700/80 dark:bg-[#0F172A]">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Example
                  </span>
                  <p className="mt-1 break-all font-mono text-sm font-medium tracking-wider text-slate-400 sm:text-[15px] dark:text-slate-500">
                    <span>{activeTab.examplePrefix}</span>
                    <mark className="rounded bg-purple-100 px-1 py-0.5 font-semibold text-purple-900 dark:bg-purple-500/30 dark:text-purple-100">
                      {activeTab.exampleHighlight}
                    </mark>
                    <span>{activeTab.exampleSuffix}</span>
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {activeTab.exampleCaption}
                  </p>
                </div>

                {/* Allowed values / key codes */}
                {activeTab.codes && activeTab.codes.length > 0 && (
                  <div className="mt-4">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {activeTab.codesLabel ?? 'Key Codes'}
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeTab.codes.map((item) => (
                        <div
                          key={item.code}
                          className="flex items-start gap-2.5 rounded-lg border border-slate-200/90 bg-slate-50/50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                        >
                          <span className="shrink-0 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">
                            {item.code}
                          </span>
                          <span className="leading-snug text-slate-700 dark:text-slate-300">
                            {item.meaning}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Common mistake note */}
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200/90 bg-amber-50/70 px-3.5 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                  <p>
                    <strong className="font-semibold">Common mistake:</strong>{' '}
                    {activeTab.mistake}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
