import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ConnectionState } from '../types';

interface KpiStripProps {
  isOpen: boolean;
  onToggle: () => void;
  connectionState: ConnectionState;
  webhookHost: string;
  onOpenSettings: () => void;
  totalRuns: number;
}

export function KpiStrip({
  isOpen,
  onToggle,
  connectionState,
  webhookHost,
  onOpenSettings,
  totalRuns,
}: KpiStripProps) {
  const statusText =
    connectionState === 'busy'
      ? 'Executing'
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-9 gap-3">
          <span className="text-[11px] font-medium text-zinc-400 tracking-wide truncate">
            MCP Command Telemetry
            {!isOpen && (
              <span className="hidden sm:inline text-zinc-500">
                {' '}
                · 12 Active Tools · FY 2026–27 · PKT UTC+5 · {statusText}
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
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-3.5 pt-1">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                    <span>Active Tools</span>
                    <span className="font-mono text-[10px] text-indigo-300/90 tabular-nums">
                      {totalRuns} runs
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono tabular-nums text-base font-semibold text-white">
                      12
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      11 MCP + RAG Vector Store
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5">
                  <div className="text-[11px] text-zinc-400">Tax Engine</div>
                  <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono tabular-nums text-base font-semibold text-white">
                      FY 2026–27
                    </span>
                    <span className="text-[11px] text-zinc-500">Pakistan PKR slabs</span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5">
                  <div className="text-[11px] text-zinc-400">Timezone</div>
                  <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono tabular-nums text-base font-semibold text-white">
                      PKT UTC+5
                    </span>
                    <span className="text-[11px] text-zinc-500">Asia/Karachi</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="text-left rounded-xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.05] hover:border-white/[0.12] px-3.5 py-2.5 transition-colors group"
                  title="Click to configure live webhook URL"
                >
                  <div className="text-[11px] text-zinc-400 flex items-center justify-between gap-2">
                    <span>Status</span>
                    <span className="font-mono text-[10px] text-zinc-500 group-hover:text-zinc-300 truncate max-w-[125px]">
                      {webhookHost}
                    </span>
                  </div>
                  <div className={`mt-0.5 font-mono text-base font-semibold ${statusColor}`}>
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
