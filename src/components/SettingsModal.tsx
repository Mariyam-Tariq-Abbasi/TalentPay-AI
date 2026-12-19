import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, RotateCcw, Webhook, X } from 'lucide-react';
import { DEFAULT_WEBHOOK_URL } from '../constants';
import { isValidWebhookUrl } from '../lib/webhook';

interface SettingsModalProps {
  isOpen: boolean;
  webhookUrl: string;
  sessionId: string;
  onClose: () => void;
  onSaveWebhook: (url: string) => void;
  onResetSession: () => void;
}

export function SettingsModal({
  isOpen,
  webhookUrl,
  sessionId,
  onClose,
  onSaveWebhook,
  onResetSession,
}: SettingsModalProps) {
  const [draftUrl, setDraftUrl] = useState(webhookUrl);
  const [error, setError] = useState('');
  const [copiedSession, setCopiedSession] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftUrl(webhookUrl);
      setError('');
    }
  }, [isOpen, webhookUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftUrl.trim();
    if (!isValidWebhookUrl(trimmed)) {
      setError('Please enter a valid http:// or https:// webhook URL.');
      return;
    }
    onSaveWebhook(trimmed);
    onClose();
  };

  const handleResetDefault = () => {
    setDraftUrl(DEFAULT_WEBHOOK_URL);
    setError('');
  };

  const handleCopySession = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCopiedSession(true);
      window.setTimeout(() => setCopiedSession(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg glass-panel-strong rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-400/25 text-indigo-300">
                  <Webhook className="w-4 h-4" />
                </span>
                <div>
                  <h2 id="settings-modal-title" className="font-display text-base font-semibold text-white">
                    Webhook Settings
                  </h2>
                  <p className="text-xs text-zinc-400">Live n8n MCP endpoint configuration</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="Close settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="webhook-url-input" className="text-xs font-medium text-zinc-200">
                    Production Webhook URL (POST)
                  </label>
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="text-[11px] font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
                  >
                    Restore default
                  </button>
                </div>
                <textarea
                  id="webhook-url-input"
                  rows={2}
                  value={draftUrl}
                  onChange={(e) => {
                    setDraftUrl(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={DEFAULT_WEBHOOK_URL}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3.5 py-2.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60 focus:outline-none resize-none leading-relaxed"
                />
                {error && <p className="mt-1.5 text-xs text-amber-300">{error}</p>}
                <p className="mt-2 text-[11.5px] text-zinc-500 leading-relaxed">
                  Requests are sent as JSON{' '}
                  <code className="font-mono text-zinc-400">{'{ chatInput, sessionId }'}</code> directly to
                  this endpoint and stored locally in your browser.
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.07]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-zinc-200">Active Session ID</span>
                  <button
                    type="button"
                    onClick={onResetSession}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Generate New</span>
                  </button>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0b0b0f] px-3 py-2">
                  <code className="flex-1 text-xs font-mono text-zinc-300 truncate tabular-nums">
                    {sessionId}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopySession}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
                  >
                    {copiedSession ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl accent-gradient text-xs font-semibold text-white shadow-[0_4px_20px_rgba(99,102,241,0.35)] hover:brightness-110 transition-all"
                >
                  Save Endpoint
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
