import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ConnectionState } from '../types';

interface KpiStripProps {
  isOpen: boolean;
  onToggle: () => void;
  connectionState: ConnectionState;
  webhookHost: string;
  onOpenSettings: () => void;
}

export function KpiStrip({
  isOpen,
  onToggle,
  connectionState,
  webhookHost,
  onOpenSettings,
}: KpiStripProps) {
  const statusText =
    connectionState === 'busy'
      ? 'Processing'
      : connectionState === 'error'
        ? 'Check Endpoint'
        : 'Live Webhook';

  const statusColor =
    connectionState === 'busy'
      ? 'text-indigo-300'
      : connectionState === 'error'
        ? 'text-amber-300'
        : 'text-emerald-400';

  return (
    <div className="border-b border-white/[0.06] bg-[#0a0a0e]/60 backdrop-blur-md shrink-0">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-9">
          <span className="text-[11px] font-medium text-zinc-500 tracking-wide truncate">
            Workspace Overview
            {!isOpen && (
              <span className="hidden sm:inline text-zinc-600">
                {' '}
                · 11 Tools · FY 2026–27 · PKT UTC+5 · {statusText}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
            aria-expanded={isOpen}
          >
            <span>{isOpen ? 'Hide KPIs' : 'Show KPIs'}</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pb-3.5 pt-1">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
                  <div className="text-[11px] text-zinc-500">Active Tools</div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm sm:text-base font-semibold text-white">
                    11
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
                  <div className="text-[11px] text-zinc-500">Tax Engine</div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm sm:text-base font-semibold text-white">
                    FY 2026–27
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
                  <div className="text-[11px] text-zinc-500">Timezone</div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm sm:text-base font-semibold text-white">
                    PKT UTC+5
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="text-left rounded-xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.12] px-3.5 py-2.5 transition-colors group"
                  title="Click to configure webhook URL"
                >
                  <div className="text-[11px] text-zinc-500 flex items-center justify-between gap-2">
                    <span>Status</span>
                    <span className="font-mono text-[10px] text-zinc-600 group-hover:text-zinc-400 truncate max-w-[110px]">
                      {webhookHost}
                    </span>
                  </div>
                  <div className={`mt-0.5 font-mono text-sm sm:text-base font-semibold ${statusColor}`}>
                    {statusText}
                  </div>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
