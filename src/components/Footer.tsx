import { Info } from 'lucide-react';
import { motion } from 'motion/react';

function FooterMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="26" height="26" rx="6" className="fill-brand-500" />
      <rect x="6" y="6" width="4" height="4" rx="1" fill="white" />
      <rect
        x="12"
        y="6"
        width="8"
        height="4"
        rx="1"
        fill="white"
        fillOpacity="0.9"
      />
      <rect
        x="6"
        y="12"
        width="4"
        height="8"
        rx="1"
        fill="white"
        fillOpacity="0.9"
      />
      <rect x="12" y="12" width="5" height="3.5" rx="0.8" fill="white" />
    </svg>
  );
}

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 mt-16 border-t border-slate-800/80 bg-[#0B0D12] text-slate-300"
    >
      <div className="mx-auto max-w-3xl px-4 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-10 sm:pb-10">
        {/* Top row */}
        <div className="print-hidden flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <FooterMark />
              <span className="text-sm font-bold tracking-tight text-white">
                FileSure
              </span>
              <span className="text-xs text-slate-600">/</span>
              <span className="text-xs font-medium text-slate-300">
                CIN &amp; LLPIN Checker
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Client-side syntax validation for Indian corporate identifiers.
            </p>
          </div>

          <span className="inline-flex self-start rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] font-medium text-slate-300 sm:self-auto">
            CIN: 21 chars · LLPIN: XXX-XXXX
          </span>
        </div>

        {/* Middle Disclaimer callout */}
        <div className="print-disclaimer mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-xs leading-relaxed text-slate-300">
          <Info
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
          />
          <p>
            <strong className="font-semibold tracking-wide text-white">
              DISCLAIMER:
            </strong>{' '}
            All validation runs locally in your browser—no data leaves your device. Syntax checks confirm format and decoded structure only; always verify live filing, active, or strike-off status on the official MCA21 portal.
          </p>
        </div>

        {/* Bottom row */}
        <div className="print-hidden mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} FileSure · CIN &amp; LLPIN Checker</span>
          <span className="font-mono text-[11px] text-slate-400">
            / focus · Esc clear · Ctrl+Shift+C copy summary
          </span>
        </div>
      </div>
    </motion.footer>
  );
}
