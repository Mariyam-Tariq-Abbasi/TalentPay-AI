import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calculator,
  CalendarClock,
  CalendarPlus,
  CalendarX,
  Check,
  ChevronDown,
  Copy,
  FileSearch,
  Globe,
  Mail,
  SlidersHorizontal,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { CONNECTED_TOOLS, QUICK_ACTIONS } from '../constants';
import type { QuickAction, QuickActionIcon } from '../types';

interface SidebarProps {
  activeActionId: string | null;
  isBusy: boolean;
  sessionId: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onTriggerAction: (action: QuickAction) => void;
  onOpenTaxModal: () => void;
  onOpenScheduleModal: () => void;
}

function renderActionIcon(icon: QuickActionIcon, active: boolean) {
  const cls = `w-4 h-4 shrink-0 transition-colors ${active ? 'text-indigo-300' : 'text-zinc-400 group-hover:text-zinc-200'}`;
  switch (icon) {
    case 'users':
      return <Users className={cls} />;
    case 'file-search':
      return <FileSearch className={cls} />;
    case 'calendar-clock':
      return <CalendarClock className={cls} />;
    case 'calendar-plus':
      return <CalendarPlus className={cls} />;
    case 'calendar-x':
      return <CalendarX className={cls} />;
    case 'calculator':
      return <Calculator className={cls} />;
    case 'globe':
      return <Globe className={cls} />;
    case 'mail':
      return <Mail className={cls} />;
  }
}

export function Sidebar({
  activeActionId,
  isBusy,
  sessionId,
  isOpenMobile,
  onCloseMobile,
  onTriggerAction,
  onOpenTaxModal,
  onOpenScheduleModal,
}: SidebarProps) {
  const [toolsOpen, setToolsOpen] = useState(true);
  const [copiedSession, setCopiedSession] = useState(false);

  const handleCopySession = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCopiedSession(true);
      window.setTimeout(() => setCopiedSession(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0c0c10]/92 backdrop-blur-2xl border-r border-white/[0.07]">
      {/* Mobile drawer top bar */}
      <div className="flex lg:hidden items-center justify-between px-4 h-14 border-b border-white/[0.07] shrink-0">
        <span className="font-display text-sm font-semibold text-white">Command Center</span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable menu */}
      <div className="flex-1 overflow-y-auto obsidian-scroll px-3 py-4 space-y-6">
        {/* Quick Actions */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2.5">
            <h2 className="text-xs font-semibold text-zinc-400 tracking-wide">Quick Actions</h2>
            <span className="text-[11px] font-mono tabular-nums text-zinc-500">
              {QUICK_ACTIONS.length}
            </span>
          </div>

          <nav className="space-y-1" aria-label="Quick Actions">
            {QUICK_ACTIONS.map((action) => {
              const isActive = activeActionId === action.id;
              return (
                <button
                  key={action.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    onTriggerAction(action);
                    onCloseMobile();
                  }}
                  className="group relative w-full flex items-start gap-2.5 px-2.5 py-2.5 rounded-xl text-left transition-transform duration-150 active:scale-[0.985] disabled:opacity-55 disabled:cursor-not-allowed"
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-sidebar-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/18 to-violet-500/12 border border-indigo-400/28 shadow-[0_0_20px_rgba(99,102,241,0.12)]"
                    />
                  )}
                  {!isActive && (
                    <span className="absolute inset-0 rounded-xl bg-transparent group-hover:bg-white/[0.04] border border-transparent group-hover:border-white/[0.05] transition-colors" />
                  )}

                  <span className="relative z-10 mt-0.5">{renderActionIcon(action.icon, isActive)}</span>
                  <span className="relative z-10 min-w-0 flex-1">
                    <span
                      className={`block text-[13px] font-medium leading-tight truncate transition-colors ${
                        isActive ? 'text-white' : 'text-zinc-200 group-hover:text-white'
                      }`}
                    >
                      {action.label}
                    </span>
                    <span className="block text-[11px] text-zinc-500 group-hover:text-zinc-400 truncate mt-0.5">
                      {action.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Custom Builders */}
        <div className="pt-4 border-t border-white/[0.06]">
          <h2 className="px-2 mb-2 text-xs font-semibold text-zinc-400 tracking-wide">
            Guided Workflows
          </h2>
          <div className="grid grid-cols-1 gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                onOpenTaxModal();
                onCloseMobile();
              }}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:bg-indigo-500/[0.08] hover:border-indigo-400/30 text-xs font-medium text-zinc-200 hover:text-white transition-all disabled:opacity-50"
            >
              <span className="flex items-center gap-2 truncate">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">Custom Tax Calculator</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-500 shrink-0">PKR</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                onOpenScheduleModal();
                onCloseMobile();
              }}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:bg-violet-500/[0.08] hover:border-violet-400/30 text-xs font-medium text-zinc-200 hover:text-white transition-all disabled:opacity-50"
            >
              <span className="flex items-center gap-2 truncate">
                <CalendarPlus className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                <span className="truncate">Custom Interview Form</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-500 shrink-0">PKT</span>
            </button>
          </div>
        </div>

        {/* Collapsible Connected Tools (11) */}
        <div className="pt-4 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={() => setToolsOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors"
            aria-expanded={toolsOpen}
          >
            <span className="flex items-center gap-2">
              <Wrench className="w-3.5 h-3.5 text-zinc-500" />
              <span>Connected Tools ({CONNECTED_TOOLS.length})</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
                toolsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {toolsOpen && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden mt-1.5 space-y-0.5 px-1"
              >
                {CONNECTED_TOOLS.map((tool) => (
                  <li
                    key={tool.id}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white/[0.03] transition-colors"
                  >
                    <span className="text-[12px] font-mono text-zinc-300 truncate">{tool.name}</span>
                    <span className="text-[11px] text-zinc-500 whitespace-nowrap shrink-0">
                      {tool.service}
                    </span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Session ID */}
      <div className="px-4 py-3 border-t border-white/[0.06] shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[11px] text-zinc-500">Session ID</span>
            <span className="block text-[11px] font-mono text-zinc-300 truncate tabular-nums">
              {sessionId}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopySession}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
            aria-label="Copy session ID"
            title="Copy Session ID"
          >
            {copiedSession ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[276px] xl:w-[288px] shrink-0 h-[calc(100vh-4rem)] sticky top-16">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet slide-over drawer */}
      <AnimatePresence>
        {isOpenMobile && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-[290px] max-w-[86vw] h-full shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
