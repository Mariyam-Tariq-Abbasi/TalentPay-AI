import { MessageSquare, RotateCcw, Settings, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';
import { BrandMark } from './BrandMark';
import type { ActiveView, ConnectionState } from '../types';

interface HeaderProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  connectionState: ConnectionState;
  onResetSession: () => void;
  onOpenSettings: () => void;
  isBusy: boolean;
  toolLogCount: number;
}

const VIEW_TABS: { id: ActiveView; label: string; shortLabel: string }[] = [
  { id: 'chatbot', label: 'AI Chatbot', shortLabel: 'AI Chatbot' },
  { id: 'console', label: 'MCP Tools Console', shortLabel: 'MCP Tools' },
];

export function Header({
  activeView,
  onChangeView,
  connectionState,
  onResetSession,
  onOpenSettings,
  isBusy,
  toolLogCount,
}: HeaderProps) {
  const statusConfig = {
    live: {
      dot: 'bg-emerald-500',
      ping: 'bg-emerald-400',
      text: 'Connected • MCP Live • 12 Tools',
      compactText: 'MCP Live • 12',
      textColor: 'text-emerald-300',
      ring: 'border-emerald-500/25 bg-emerald-500/[0.07]',
    },
    busy: {
      dot: 'bg-indigo-400',
      ping: 'bg-indigo-400',
      text: 'Querying • MCP Live • 12 Tools',
      compactText: 'Querying MCP...',
      textColor: 'text-indigo-200',
      ring: 'border-indigo-500/30 bg-indigo-500/[0.09]',
    },
    error: {
      dot: 'bg-amber-400',
      ping: 'bg-amber-400',
      text: 'Retry Ready • MCP • 12 Tools',
      compactText: 'Retry Ready',
      textColor: 'text-amber-300',
      ring: 'border-amber-500/25 bg-amber-500/[0.07]',
    },
  }[connectionState];

  const renderSwitcher = (layoutId: string, fullWidth = false) => (
    <div
      role="tablist"
      aria-label="Workspace view switcher"
      className={`inline-flex items-center p-1 rounded-xl border border-white/[0.09] bg-[#111116]/90 backdrop-blur-md ${
        fullWidth ? 'w-full grid grid-cols-2' : 'shrink-0'
      }`}
    >
      {VIEW_TABS.map((tab) => {
        const active = activeView === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChangeView(tab.id)}
            className={`relative inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-lg accent-gradient shadow-[0_2px_16px_rgba(99,102,241,0.38)] ring-1 ring-white/15"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {tab.id === 'chatbot' ? (
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Wrench className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {tab.id === 'console' && toolLogCount > 0 && !active && (
                <span className="ml-0.5 text-[10px] font-mono tabular-nums text-indigo-300">
                  {toolLogCount}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090b]/85 backdrop-blur-xl shrink-0">
      {/* Primary header row */}
      <div className="h-16 px-4 lg:px-6 flex items-center justify-between gap-3 lg:gap-5">
        {/* Left: Brand logo + Title + Subtitle */}
        <div className="flex items-center gap-3 min-w-0 shrink">
          <BrandMark className="w-8 h-8" />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-[15px] sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
                TalentPay AI
              </span>
              {/* Live pulsing MCP badge beside brand */}
              <button
                type="button"
                onClick={onOpenSettings}
                title="View or edit live webhook endpoint"
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium tracking-wide transition-colors hover:brightness-110 whitespace-nowrap shrink-0 ${statusConfig.ring} ${statusConfig.textColor}`}
              >
                <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                  <span
                    className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${statusConfig.ping}`}
                  />
                  <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
                </span>
                <span className="hidden xl:inline">{statusConfig.text}</span>
                <span className="xl:hidden">{statusConfig.compactText}</span>
              </button>
            </div>
            <p className="hidden sm:block text-[11.5px] text-zinc-400 truncate leading-tight mt-0.5">
              HR, Recruitment &amp; Pakistan FY 2026-27 Payroll Assistant
            </p>
          </div>
        </div>

        {/* Center/Right: Desktop Segmented View Switcher */}
        <div className="hidden lg:flex items-center shrink-0">
          {renderSwitcher('header-view-pill-desktop')}
        </div>

        {/* Right: Reset Session + Settings */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Compact mobile status indicator */}
          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex md:hidden items-center gap-1.5 px-2 py-1 rounded-full border text-[10.5px] font-medium whitespace-nowrap shrink-0 ${statusConfig.ring} ${statusConfig.textColor}`}
            title={statusConfig.text}
          >
            <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${statusConfig.ping}`}
              />
              <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
            </span>
            <span>{statusConfig.compactText}</span>
          </button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={onResetSession}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 h-9 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-zinc-200 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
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
      </div>

      {/* Tablet / Mobile view switcher sub-header */}
      <div className="lg:hidden px-4 pb-2.5">
        {renderSwitcher('header-view-pill-mobile', true)}
      </div>
    </header>
  );
}
