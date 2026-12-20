/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AuroraBackground } from './components/AuroraBackground';
import { Header } from './components/Header';
import { ChatbotView } from './components/ChatbotView';
import { McpConsoleView } from './components/McpConsoleView';
import { SettingsModal } from './components/SettingsModal';
import { deriveLoadingSteps } from './constants';
import {
  clearMessages,
  clearToolLogs,
  generateSessionId,
  loadMessages,
  loadOrCreateSessionId,
  loadToolLogs,
  loadWebhookUrl,
  saveMessages,
  saveSessionId,
  saveToolLogs,
  saveWebhookUrl,
  sendToWebhook,
} from './lib/webhook';
import type {
  ActiveView,
  ChatMessage,
  ConnectionState,
  QuickAction,
  ToolExecutionLog,
} from './types';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('chatbot');
  const [webhookUrl, setWebhookUrl] = useState<string>(() => loadWebhookUrl());
  const [sessionId, setSessionId] = useState<string>(() => loadOrCreateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages());
  const [toolLogs, setToolLogs] = useState<ToolExecutionLog[]>(() => loadToolLogs());
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSteps, setLoadingSteps] = useState<string[]>(['Querying MCP Server...']);
  const [connectionState, setConnectionState] = useState<ConnectionState>('live');

  const [kpiOpen, setKpiOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  useEffect(() => {
    saveToolLogs(toolLogs);
  }, [toolLogs]);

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
      options?: {
        actionLabel?: string;
        actionId?: string;
        toolName?: string;
        logExecution?: boolean;
        skipUserBubble?: boolean;
        replaceErrorId?: string;
        replaceLogId?: string;
      }
    ) => {
      const trimmed = prompt.trim();
      if (!trimmed || isLoading) return;

      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setConnectionState('busy');
      setLoadingSteps(deriveLoadingSteps(trimmed, options?.actionId));
      setActiveActionId(options?.actionId ?? null);

      if (options?.replaceErrorId) {
        setMessages((prev) => prev.filter((m) => m.id !== options.replaceErrorId));
      }

      if (!options?.skipUserBubble) {
        const userMsg: ChatMessage = {
          id: makeId('msg'),
          role: 'user',
          content: trimmed,
          timestamp: new Date().toISOString(),
          actionLabel: options?.actionLabel,
        };
        setMessages((prev) => [...prev, userMsg]);
      }

      // Create execution log entry whenever triggered from Console or explicitly requested
      let currentLogId: string | null = null;
      if (options?.logExecution) {
        currentLogId = makeId('log');
        const newLog: ToolExecutionLog = {
          id: currentLogId,
          actionLabel: options.actionLabel || 'MCP Action',
          toolName: options.toolName,
          prompt: trimmed,
          status: 'running',
          startedAt: new Date().toISOString(),
          actionId: options.actionId,
        };
        setToolLogs((prev) => {
          const filtered = options.replaceLogId
            ? prev.filter((l) => l.id !== options.replaceLogId)
            : prev;
          return [newLog, ...filtered].slice(0, 40);
        });
      }

      try {
        const result = await sendToWebhook(webhookUrl, trimmed, sessionId, controller.signal);
        const aiMsgId = makeId('msg');
        const aiMsg: ChatMessage = {
          id: aiMsgId,
          role: 'assistant',
          content: result.reply,
          timestamp: new Date().toISOString(),
          durationMs: result.durationMs,
        };
        setMessages((prev) => [...prev, aiMsg]);
        setConnectionState('live');

        if (currentLogId) {
          setToolLogs((prev) =>
            prev.map((log) =>
              log.id === currentLogId
                ? {
                    ...log,
                    status: 'success',
                    durationMs: result.durationMs,
                    response: result.reply,
                    messageId: aiMsgId,
                  }
                : log
            )
          );
        }
      } catch (err) {
        const errText =
          err instanceof Error
            ? err.message
            : 'Unable to reach the live n8n webhook. Please try again.';
        const errMsg: ChatMessage = {
          id: makeId('msg'),
          role: 'error',
          content: errText,
          timestamp: new Date().toISOString(),
          failedPrompt: trimmed,
          failedActionId: options?.actionId,
        };
        setMessages((prev) => [...prev, errMsg]);
        setConnectionState('error');

        if (currentLogId) {
          setToolLogs((prev) =>
            prev.map((log) =>
              log.id === currentLogId
                ? {
                    ...log,
                    status: 'error',
                    errorMessage: errText,
                  }
                : log
            )
          );
        }
      } finally {
        setIsLoading(false);
        setActiveActionId(null);
        abortRef.current = null;
      }
    },
    [isLoading, sessionId, webhookUrl]
  );

  const handleStopRequest = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleTriggerConsoleAction = useCallback(
    (action: QuickAction) => {
      void sendPrompt(action.prompt, {
        actionLabel: action.label,
        actionId: action.id,
        toolName: action.service,
        logExecution: true,
      });
    },
    [sendPrompt]
  );

  const handleRunConsolePrompt = useCallback(
    (
      prompt: string,
      actionLabel: string,
      options?: { actionId?: string; toolName?: string }
    ) => {
      void sendPrompt(prompt, {
        actionLabel,
        actionId: options?.actionId,
        toolName: options?.toolName,
        logExecution: true,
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

  const handleRetryLog = useCallback(
    (log: ToolExecutionLog) => {
      void sendPrompt(log.prompt, {
        actionLabel: log.actionLabel,
        actionId: log.actionId,
        toolName: log.toolName,
        logExecution: true,
        skipUserBubble: true,
        replaceLogId: log.id,
      });
    },
    [sendPrompt]
  );

  const handleClearLogs = useCallback(() => {
    setToolLogs([]);
    clearToolLogs();
    showToast('Execution log cleared');
  }, [showToast]);

  const handleResetSession = useCallback(() => {
    if (isLoading) {
      abortRef.current?.abort();
    }
    const freshId = generateSessionId();
    setSessionId(freshId);
    saveSessionId(freshId);
    setMessages([]);
    clearMessages();
    setToolLogs([]);
    clearToolLogs();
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen h-screen flex flex-col overflow-hidden bg-[#09090b] text-zinc-100">
        <AuroraBackground />

        <Header
          activeView={activeView}
          onChangeView={setActiveView}
          connectionState={connectionState}
          onResetSession={handleResetSession}
          onOpenSettings={() => setSettingsOpen(true)}
          isBusy={isLoading}
          toolLogCount={toolLogs.length}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'chatbot' ? (
              <motion.div
                key="view-chatbot"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex flex-col min-h-0 overflow-hidden"
              >
                <ChatbotView
                  messages={messages}
                  isLoading={isLoading}
                  loadingSteps={loadingSteps}
                  onSendMessage={(prompt, actionLabel, actionId) =>
                    void sendPrompt(prompt, {
                      actionLabel,
                      actionId,
                      logExecution: false,
                    })
                  }
                  onRetryMessage={handleRetryMessage}
                  onStopRequest={handleStopRequest}
                  onSwitchToConsole={() => setActiveView('console')}
                />
              </motion.div>
            ) : (
              <motion.div
                key="view-console"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex flex-col min-h-0 overflow-hidden"
              >
                <McpConsoleView
                  kpiOpen={kpiOpen}
                  onToggleKpi={() => setKpiOpen((prev) => !prev)}
                  connectionState={connectionState}
                  webhookHost={webhookHost}
                  sessionId={sessionId}
                  isLoading={isLoading}
                  loadingSteps={loadingSteps}
                  activeActionId={activeActionId}
                  toolLogs={toolLogs}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onTriggerAction={handleTriggerConsoleAction}
                  onRunPrompt={handleRunConsolePrompt}
                  onRetryLog={handleRetryLog}
                  onClearLogs={handleClearLogs}
                  onStopRequest={handleStopRequest}
                  onViewInChat={() => setActiveView('chatbot')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Settings Modal */}
        <SettingsModal
          isOpen={settingsOpen}
          webhookUrl={webhookUrl}
          sessionId={sessionId}
          onClose={() => setSettingsOpen(false)}
          onSaveWebhook={handleSaveWebhook}
          onResetSession={handleResetSession}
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
