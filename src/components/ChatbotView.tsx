import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  RefreshCw,
  Square,
  Wrench,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { MarkdownMessage } from './MarkdownMessage';
import { CHAT_DEMO_CHIPS } from '../constants';
import { formatTimeShort } from '../lib/webhook';
import type { ChatMessage } from '../types';

interface ChatbotViewProps {
  messages: ChatMessage[];
  isLoading: boolean;
  loadingSteps: string[];
  onSendMessage: (prompt: string, actionLabel?: string, actionId?: string) => void;
  onRetryMessage: (message: ChatMessage) => void;
  onStopRequest: () => void;
  onSwitchToConsole: () => void;
}

export function ChatbotView({
  messages,
  isLoading,
  loadingSteps,
  onSendMessage,
  onRetryMessage,
  onStopRequest,
  onSwitchToConsole,
}: ChatbotViewProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isLoading) {
      setStepIndex(0);
      return;
    }
    const interval = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % Math.max(1, loadingSteps.length));
    }, 2100);
    return () => window.clearInterval(interval);
  }, [isLoading, loadingSteps]);

  useEffect(() => {
    if (!showScrollBtn) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isLoading, showScrollBtn]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [input]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 160);
  };

  const scrollToBottom = () => {
    setShowScrollBtn(false);
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    setShowScrollBtn(false);
    onSendMessage(trimmed);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyReply = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const currentLoadingText = loadingSteps[stepIndex] || 'Querying MCP Server...';

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      {/* Centered spacious chat viewport */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto obsidian-scroll px-4 sm:px-6 lg:px-8 pt-6 pb-48"
      >
        <div className="max-w-4xl mx-auto">
          {messages.length === 0 && !isLoading ? (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="py-12 sm:py-20 flex flex-col items-center text-center"
            >
              <BrandMark className="w-14 h-14 mb-6" />
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white [text-wrap:balance] max-w-xl">
                Ask anything about HR, hiring &amp; payroll
              </h1>
              <p className="mt-3 text-sm sm:text-[15px] text-zinc-400 max-w-lg leading-relaxed">
                Chat naturally in English or Roman Urdu with TalentPay AI. Connected live to your
                HR Knowledge Base, Google Workspace, Calendar in PKT, Tavily search, and Pakistan
                FY 2026–27 tax engine.
              </p>

              <button
                type="button"
                onClick={onSwitchToConsole}
                className="mt-7 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] hover:border-indigo-400/35 text-xs font-medium text-zinc-200 hover:text-white transition-all group"
              >
                <Wrench className="w-3.5 h-3.5 text-indigo-400" />
                <span>Need structured forms or direct tool triggers? Open MCP Tools Console</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-indigo-300 group-hover:translate-x-0.5 transition-all" />
              </button>
            </motion.div>
          ) : (
            <div className="space-y-5">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'user' && (
                      <div className="max-w-[88%] sm:max-w-[76%] flex flex-col items-end">
                        <div className="rounded-2xl rounded-tr-md px-4 py-3 accent-gradient text-white text-[14.5px] leading-relaxed shadow-[0_8px_32px_rgba(99,102,241,0.22)] ring-1 ring-white/10">
                          <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                        </div>
                        <div className="mt-1.5 px-1 flex items-center gap-2 text-[11px] text-zinc-500">
                          {msg.actionLabel && (
                            <>
                              <span className="text-zinc-400">{msg.actionLabel}</span>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <span className="font-mono tabular-nums">
                            {formatTimeShort(msg.timestamp)}
                          </span>
                        </div>
                      </div>
                    )}

                    {msg.role === 'assistant' && (
                      <div className="w-full max-w-[96%] sm:max-w-[90%] flex items-start gap-3">
                        <BrandMark className="w-7 h-7 mt-0.5 hidden sm:flex" />
                        <div className="min-w-0 flex-1">
                          <div className="glass-panel rounded-2xl rounded-tl-md px-4 py-3.5 sm:px-5 sm:py-4">
                            <MarkdownMessage content={msg.content} />
                          </div>
                          <div className="mt-1.5 px-1 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                              <span className="font-medium text-zinc-400">TalentPay AI</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {formatTimeShort(msg.timestamp)}
                              </span>
                              {typeof msg.durationMs === 'number' && msg.durationMs > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    {(msg.durationMs / 1000).toFixed(1)}s
                                  </span>
                                </>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyReply(msg.id, msg.content)}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
                              aria-label="Copy AI response"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.role === 'error' && (
                      <div className="w-full max-w-[96%] sm:max-w-[85%] flex items-start gap-3">
                        <div className="w-7 h-7 mt-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 hidden sm:flex items-center justify-center shrink-0">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                        </div>
                        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3.5">
                          <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-amber-300 mb-1">
                                Webhook Request Failed
                              </div>
                              <p className="text-[13px] text-zinc-200 leading-relaxed break-words">
                                {msg.content}
                              </p>
                            </div>
                            {msg.failedPrompt && (
                              <button
                                type="button"
                                onClick={() => onRetryMessage(msg)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-medium text-amber-100 transition-colors whitespace-nowrap shrink-0"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Retry</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Smooth Thinking & Rotating MCP Status Indicator */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-start gap-3"
                  >
                    <BrandMark className="w-7 h-7 mt-0.5 hidden sm:flex" />
                    <div className="glass-panel rounded-2xl rounded-tl-md px-4 py-3.5 min-w-[260px] max-w-md relative overflow-hidden">
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="animate-shimmer h-full w-1/2 bg-gradient-to-r from-transparent via-indigo-400/[0.09] to-transparent" />
                      </div>
                      <div className="relative flex items-center gap-3">
                        <div className="flex items-end gap-1 h-4 shrink-0" aria-hidden="true">
                          <motion.span
                            animate={{ height: ['35%', '100%', '45%'] }}
                            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                            className="w-1 rounded-full bg-indigo-400"
                          />
                          <motion.span
                            animate={{ height: ['90%', '30%', '85%'] }}
                            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
                            className="w-1 rounded-full bg-violet-400"
                          />
                          <motion.span
                            animate={{ height: ['40%', '95%', '35%'] }}
                            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                            className="w-1 rounded-full bg-indigo-300"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-medium text-white leading-tight">
                            TalentPay AI is thinking...
                          </div>
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={currentLoadingText}
                              initial={{ opacity: 0, y: 3 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -3 }}
                              transition={{ duration: 0.18 }}
                              className="text-[11.5px] font-mono text-indigo-300/90 truncate mt-0.5"
                            >
                              {currentLoadingText}
                            </motion.div>
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          <div ref={endRef} className="h-2" />
        </div>
      </div>

      {/* Scroll to latest floating button */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={scrollToBottom}
            className="absolute bottom-[170px] left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel-strong text-xs font-medium text-zinc-200 hover:text-white shadow-lg"
          >
            <ArrowDown className="w-3.5 h-3.5 text-indigo-300" />
            <span>Latest</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Glassmorphic Bottom Chat Bar + 4 Demo Prompt Chips */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3 sm:px-6 lg:px-8 pb-4 pt-6 bg-gradient-to-t from-[#09090b] via-[#09090b]/90 to-transparent">
        <div className="pointer-events-auto max-w-4xl mx-auto">
          {/* 4 Clickable Quick-Action Demo Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-center gap-1.5 mb-2.5">
            {CHAT_DEMO_CHIPS.map((chip) => (
              <motion.button
                key={chip.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                disabled={isLoading}
                onClick={() => onSendMessage(chip.prompt, chip.hint, chip.actionId)}
                className="flex items-center justify-between lg:justify-start gap-2 px-3 py-1.5 rounded-xl border border-white/[0.08] bg-[#121218]/90 hover:bg-indigo-500/15 hover:border-indigo-400/35 text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-0"
              >
                <span className="text-[12px] font-medium text-zinc-200 hover:text-white truncate">
                  {chip.label}
                </span>
                <span className="text-[10.5px] font-mono text-indigo-300/80 whitespace-nowrap shrink-0">
                  {chip.hint}
                </span>
              </motion.button>
            ))}
          </div>

          <div className="glass-panel-strong rounded-2xl p-2 pl-4 flex items-end gap-2 shadow-[0_16px_50px_rgba(0,0,0,0.65)] focus-within:border-indigo-400/45 focus-within:shadow-[0_16px_50px_rgba(99,102,241,0.14)] transition-all">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Message TalentPay AI (English or Roman Urdu)..."
              className="flex-1 bg-transparent resize-none outline-none focus-visible:outline-none py-2.5 text-[14.5px] text-zinc-100 placeholder:text-zinc-500 max-h-[168px] obsidian-scroll leading-relaxed disabled:opacity-60"
            />

            {isLoading ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={onStopRequest}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] text-zinc-100 transition-colors shrink-0 mb-0.5"
                aria-label="Cancel request"
                title="Cancel active request"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: input.trim() ? 1.04 : 1 }}
                whileTap={{ scale: input.trim() ? 0.95 : 1 }}
                onClick={handleSubmit}
                disabled={!input.trim()}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl accent-gradient text-white shadow-[0_4px_20px_rgba(99,102,241,0.4)] hover:brightness-110 disabled:opacity-35 disabled:shadow-none disabled:cursor-not-allowed transition-all shrink-0 mb-0.5"
                aria-label="Send message"
                title="Send (Enter)"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.25]" />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
