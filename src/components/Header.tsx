import { Menu, RotateCcw, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { BrandMark } from './BrandMark';
import type { ConnectionState } from '../types';

interface HeaderProps {
  connectionState: ConnectionState;
  onOpenMenu: () => void;
  onResetSession: () => void;
  onOpenSettings: () => void;
  isBusy: boolean;
}

export function Header({
  connectionState,
  onOpenMenu,
  onResetSession,
  onOpenSettings,
  isBusy,
}: HeaderProps) {
  const statusConfig = {
    live: {
      dot: 'bg-emerald-500',
      ping: 'bg-emerald-400',
      text: 'MCP Live · 11 Tools',
      textColor: 'text-emerald-300',
      ring: 'border-emerald-500/25 bg-emerald-500/[0.07]',
    },
    busy: {
      dot: 'bg-indigo-400',
      ping: 'bg-indigo-400',
      text: 'Querying MCP · 11 Tools',
      textColor: 'text-indigo-200',
      ring: 'border-indigo-500/30 bg-indigo-500/[0.09]',
    },
    error: {
      dot: 'bg-amber-400',
      ping: 'bg-amber-400',
      text: 'Retry Ready · 11 Tools',
      textColor: 'text-amber-300',
      ring: 'border-amber-500/25 bg-amber-500/[0.07]',
    },
  }[connectionState];

  return (
    <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 flex items-center justify-between gap-4 border-b border-white/[0.07] bg-[#09090b]/80 backdrop-blur-xl shrink-0">
      {/* Left: Mobile Drawer Trigger + Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors shrink-0"
          aria-label="Open navigation sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark className="w-8 h-8" />
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-display text-[15px] sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              TalentPay AI
            </span>
            <span className="hidden xl:inline text-xs text-zinc-500 whitespace-nowrap truncate">
              HR &amp; Finance Command Center
            </span>
          </div>
        </div>
      </div>

      {/* Center: Live MCP Status Badge */}
      <div className="hidden sm:flex items-center justify-center shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          title="View or edit live webhook endpoint"
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-colors hover:brightness-110 whitespace-nowrap shrink-0 ${statusConfig.ring} ${statusConfig.textColor}`}
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${statusConfig.ping}`}
            />
            <span className={`relative inline-flex h-2 w-2 rounded-full ${statusConfig.dot}`} />
          </span>
          <span className="whitespace-nowrap">{statusConfig.text}</span>
        </button>
      </div>

      {/* Right: Reset Session & Settings */}
      <div className="flex items-center gap-2 shrink-0">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={onResetSession}
          disabled={isBusy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 h-9 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-zinc-200 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          title="Start a new persistent session UUID and clear thread"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">New Session</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={onOpenSettings}
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition-colors shrink-0"
          aria-label="Open webhook settings"
          title="Webhook Settings"
        >
          <Settings className="w-4 h-4" />
        </motion.button>
      </div>
    </header>
  );
}
