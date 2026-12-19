/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AuroraBackground } from './components/AuroraBackground';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { KpiStrip } from './components/KpiStrip';
import { ChatWorkspace } from './components/ChatWorkspace';
import { SettingsModal } from './components/SettingsModal';
import { TaxModal } from './components/TaxModal';
import { ScheduleModal } from './components/ScheduleModal';
import { deriveLoadingSteps } from './constants';
import {
  clearMessages,
  generateSessionId,
  loadMessages,
  loadOrCreateSessionId,
  loadWebhookUrl,
  saveMessages,
  saveSessionId,
  saveWebhookUrl,
  sendToWebhook,
} from './lib/webhook';
import type { ChatMessage, ConnectionState, QuickAction } from './types';

function makeMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [webhookUrl, setWebhookUrl] = useState<string>(() => loadWebhookUrl());
  const [sessionId, setSessionId] = useState<string>(() => loadOrCreateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages());
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSteps, setLoadingSteps] = useState<string[]>(['Querying MCP Server...']);
  const [connectionState, setConnectionState] = useState<ConnectionState>('live');

  const [kpiOpen, setKpiOpen] = useState(true);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [taxOpen, setTaxOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const webhookHost = useMemo(() => {
    try {
      return new URL(webhookUrl).hostname;
    } catch {
      return 'custom';
    }
  }, [webhookUrl]);

  const sendPrompt = useCallback(
    async (
      prompt: string,
      options?: { actionLabel?: string; actionId?: string; skipUserBubble?: boolean; replaceErrorId?: string }
    ) => {
      const trimmed = prompt.trim();
      if (!trimmed || isLoading) return;

      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setConnectionState('busy');
      setLoadingSteps(deriveLoadingSteps(trimmed, options?.actionId));
      if (options?.actionId) {
        setActiveActionId(options.actionId);
      }

      if (options?.replaceErrorId) {
        setMessages((prev) => prev.filter((m) => m.id !== options.replaceErrorId));
      }

      if (!options?.skipUserBubble) {
        const userMsg: ChatMessage = {
          id: makeMessageId(),
          role: 'user',
          content: trimmed,
          timestamp: new Date().toISOString(),
          actionLabel: options?.actionLabel,
        };
        setMessages((prev) => [...prev, userMsg]);
      }

      try {
        const result = await sendToWebhook(webhookUrl, trimmed, sessionId, controller.signal);
        const aiMsg: ChatMessage = {
          id: makeMessageId(),
          role: 'assistant',
          content: result.reply,
          timestamp: new Date().toISOString(),
          durationMs: result.durationMs,
        };
        setMessages((prev) => [...prev, aiMsg]);
        setConnectionState('live');
      } catch (err) {
        const errText =
          err instanceof Error
            ? err.message
            : 'Unable to reach the live n8n webhook. Please try again.';
        const errMsg: ChatMessage = {
          id: makeMessageId(),
          role: 'error',
          content: errText,
          timestamp: new Date().toISOString(),
          failedPrompt: trimmed,
          failedActionId: options?.actionId,
        };
        setMessages((prev) => [...prev, errMsg]);
        setConnectionState('error');
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [isLoading, sessionId, webhookUrl]
  );

  const handleStopRequest = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleTriggerAction = useCallback(
    (action: QuickAction) => {
      void sendPrompt(action.prompt, {
        actionLabel: action.label,
        actionId: action.id,
      });
    },
    [sendPrompt]
  );

  const handleRetryMessage = useCallback(
    (message: ChatMessage) => {
      if (!message.failedPrompt) return;
      void sendPrompt(message.failedPrompt, {
        actionId: message.failedActionId,
        skipUserBubble: true,
        replaceErrorId: message.id,
      });
    },
    [sendPrompt]
  );

  const handleResetSession = useCallback(() => {
    if (isLoading) {
      abortRef.current?.abort();
    }
    const freshId = generateSessionId();
    setSessionId(freshId);
    saveSessionId(freshId);
    setMessages([]);
    clearMessages();
    setActiveActionId(null);
    setConnectionState('live');
    showToast('Started new session');
  }, [isLoading, showToast]);

  const handleSaveWebhook = useCallback(
    (nextUrl: string) => {
      setWebhookUrl(nextUrl);
      saveWebhookUrl(nextUrl);
      setConnectionState('live');
      showToast('Webhook endpoint updated');
    },
    [showToast]
  );

  const handleModalPrompt = useCallback(
    (prompt: string, label: string) => {
      void sendPrompt(prompt, { actionLabel: label });
    },
    [sendPrompt]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen h-screen flex flex-col overflow-hidden bg-[#09090b] text-zinc-100">
        <AuroraBackground />

        <Header
          connectionState={connectionState}
          onOpenMenu={() => setSidebarOpenMobile(true)}
          onResetSession={handleResetSession}
          onOpenSettings={() => setSettingsOpen(true)}
          isBusy={isLoading}
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 flex min-h-0 overflow-hidden"
        >
          <Sidebar
            activeActionId={activeActionId}
            isBusy={isLoading}
            sessionId={sessionId}
            isOpenMobile={sidebarOpenMobile}
            onCloseMobile={() => setSidebarOpenMobile(false)}
            onTriggerAction={handleTriggerAction}
            onOpenTaxModal={() => setTaxOpen(true)}
            onOpenScheduleModal={() => setScheduleOpen(true)}
          />

          <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
            <KpiStrip
              isOpen={kpiOpen}
              onToggle={() => setKpiOpen((prev) => !prev)}
              connectionState={connectionState}
              webhookHost={webhookHost}
              onOpenSettings={() => setSettingsOpen(true)}
            />

            <ChatWorkspace
              messages={messages}
              isLoading={isLoading}
              loadingSteps={loadingSteps}
              onSendMessage={(prompt, actionLabel, actionId) =>
                void sendPrompt(prompt, { actionLabel, actionId })
              }
              onRetryMessage={handleRetryMessage}
              onStopRequest={handleStopRequest}
              onTriggerAction={handleTriggerAction}
              onOpenTaxModal={() => setTaxOpen(true)}
              onOpenScheduleModal={() => setScheduleOpen(true)}
            />
          </main>
        </motion.div>

        {/* Modals */}
        <SettingsModal
          isOpen={settingsOpen}
          webhookUrl={webhookUrl}
          sessionId={sessionId}
          onClose={() => setSettingsOpen(false)}
          onSaveWebhook={handleSaveWebhook}
          onResetSession={handleResetSession}
        />

        <TaxModal
          isOpen={taxOpen}
          onClose={() => setTaxOpen(false)}
          onSubmitPrompt={handleModalPrompt}
        />

        <ScheduleModal
          isOpen={scheduleOpen}
          onClose={() => setScheduleOpen(false)}
          onSubmitPrompt={handleModalPrompt}
        />

        {/* Quiet status toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="fixed top-20 right-5 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-panel-strong border-emerald-500/25 text-xs font-medium text-zinc-100 shadow-2xl"
              role="status"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
