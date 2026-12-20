import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarClock,
  CalendarPlus,
  CalendarX,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileSearch,
  Globe,
  Loader2,
  Mail,
  MessageSquare,
  Play,
  RefreshCw,
  Square,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { KpiStrip } from './KpiStrip';
import { MarkdownMessage } from './MarkdownMessage';
import { CONNECTED_TOOLS, QUICK_ACTIONS, TAX_PRESETS_PKR } from '../constants';
import { formatPKR, formatTimeShort } from '../lib/webhook';
import type {
  ConnectedTool,
  ConnectionState,
  QuickAction,
  QuickActionIcon,
  ToolCategory,
  ToolExecutionLog,
} from '../types';

interface McpConsoleViewProps {
  kpiOpen: boolean;
  onToggleKpi: () => void;
  connectionState: ConnectionState;
  webhookHost: string;
  sessionId: string;
  isLoading: boolean;
  loadingSteps: string[];
  activeActionId: string | null;
  toolLogs: ToolExecutionLog[];
  onOpenSettings: () => void;
  onTriggerAction: (action: QuickAction) => void;
  onRunPrompt: (prompt: string, actionLabel: string, options?: { actionId?: string; toolName?: string }) => void;
  onRetryLog: (log: ToolExecutionLog) => void;
  onClearLogs: () => void;
  onStopRequest: () => void;
  onViewInChat: () => void;
}

const TOOL_FILTERS: ('All' | ToolCategory)[] = [
  'All',
  'Workspace',
  'Finance',
  'Knowledge Base',
  'Research',
];

function renderActionIcon(icon: QuickActionIcon, active: boolean) {
  const cls = `w-4 h-4 shrink-0 ${active ? 'text-indigo-200' : 'text-indigo-300'}`;
  switch (icon) {
    case 'book-open':
      return <BookOpen className={cls} />;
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

export function McpConsoleView({
  kpiOpen,
  onToggleKpi,
  connectionState,
  webhookHost,
  sessionId,
  isLoading,
  loadingSteps,
  activeActionId,
  toolLogs,
  onOpenSettings,
  onTriggerAction,
  onRunPrompt,
  onRetryLog,
  onClearLogs,
  onStopRequest,
  onViewInChat,
}: McpConsoleViewProps) {
  // Structured Forms state
  const [activeForm, setActiveForm] = useState<'tax' | 'interview'>('tax');
  const [taxAmount, setTaxAmount] = useState('250000');
  const [taxPeriod, setTaxPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [taxNotes, setTaxNotes] = useState('');
  const [taxError, setTaxError] = useState('');

  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candRole, setCandRole] = useState('');
  const [intDate, setIntDate] = useState('2026-12-22');
  const [intTime, setIntTime] = useState('15:00');
  const [intDuration, setIntDuration] = useState<'30' | '45' | '60'>('30');
  const [intNotes, setIntNotes] = useState('');
  const [intError, setIntError] = useState('');

  // Tool Registry filter
  const [toolFilter, setToolFilter] = useState<'All' | ToolCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({});
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setStepIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % Math.max(1, loadingSteps.length));
    }, 2000);
    return () => window.clearInterval(timer);
  }, [isLoading, loadingSteps]);

  const numericTax = Number(taxAmount.replace(/,/g, '').trim());
  const taxValid = Number.isFinite(numericTax) && numericTax > 0;
  const monthlyTaxGross = taxPeriod === 'monthly' ? numericTax : numericTax / 12;
  const annualTaxGross = taxPeriod === 'annual' ? numericTax : numericTax * 12;

  const filteredTools: ConnectedTool[] =
    toolFilter === 'All'
      ? CONNECTED_TOOLS
      : CONNECTED_TOOLS.filter((t) => t.category === toolFilter);

  const handleSubmitTax = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxValid) {
      setTaxError('Enter a valid gross salary amount in PKR greater than 0.');
      return;
    }
    const formatted = formatPKR(numericTax);
    const lines = [
      `Use calculate_salary_tax to compute the FY 2026–27 Pakistan salaried income tax for a gross ${taxPeriod} salary of ${formatted}.`,
      taxPeriod === 'monthly'
        ? `(${formatPKR(annualTaxGross)} annualized.)`
        : `(${formatPKR(monthlyTaxGross)} monthly equivalent.)`,
      'Return a clear markdown table with annual gross income, applicable FY 2026–27 tax slab, annual tax, monthly tax deduction, effective tax rate, and monthly/annual net take-home pay in PKR.',
    ];
    if (taxNotes.trim()) lines.push(`Additional context: ${taxNotes.trim()}`);

    onRunPrompt(
      lines.join(' '),
      `Tax · ${formatted}/${taxPeriod === 'monthly' ? 'mo' : 'yr'}`,
      { actionId: 'calculate-tax', toolName: 'calculate_salary_tax' }
    );
  };

  const handleSubmitInterview = (e: React.FormEvent) => {
    e.preventDefault();
    const name = candName.trim();
    const email = candEmail.trim();
    if (!name) {
      setIntError('Candidate name is required.');
      return;
    }
    if (!email || !email.includes('@')) {
      setIntError('Enter a valid candidate email address.');
      return;
    }
    if (!intDate || !intTime) {
      setIntError('Choose both date and time (PKT).');
      return;
    }
    const parts = [
      `Schedule a ${intDuration}-minute interview for ${name} (${email})`,
      candRole.trim() ? `for the ${candRole.trim()} position` : '',
      `on ${intDate} at ${intTime} PKT (UTC+5).`,
      'First verify slot availability on Google Calendar, then create the event, update the candidate tracker row in Google Sheets, send a confirmation email via Gmail, and reply with the real Event ID and meeting details.',
    ];
    if (intNotes.trim()) parts.push(`Notes: ${intNotes.trim()}`);

    onRunPrompt(parts.filter(Boolean).join(' '), `Schedule · ${name}`, {
      actionId: 'schedule-ali',
      toolName: 'Schedule Interview',
    });
    setCandName('');
    setCandEmail('');
    setCandRole('');
    setIntNotes('');
    setIntError('');
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1700);
    } catch {
      // Ignore clipboard failures
    }
  };

  const toggleExpandLog = (id: string) => {
    setExpandedLogIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const currentStep = loadingSteps[stepIndex] || 'Querying MCP Server...';

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <KpiStrip
        isOpen={kpiOpen}
        onToggle={onToggleKpi}
        connectionState={connectionState}
        webhookHost={webhookHost}
        onOpenSettings={onOpenSettings}
        totalRuns={toolLogs.length}
      />

      <div className="flex-1 overflow-y-auto obsidian-scroll">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
          {/* Console intro bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                MCP Tools Console
              </h1>
              <p className="text-xs sm:text-[13px] text-zinc-400 mt-1">
                Direct triggers, structured payroll &amp; scheduling forms, and live execution logs
                connected to your production n8n webhook.
              </p>
            </div>
            <button
              type="button"
              onClick={onViewInChat}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-zinc-100 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <MessageSquare className="w-3.5 h-3.5 text-indigo-300" />
              <span>View in Chat</span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT / MAIN WORKSPACE */}
            <div className="xl:col-span-8 space-y-6 min-w-0">
              {/* Structured Input Forms Panel */}
              <section className="glass-panel rounded-2xl p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
                  <div>
                    <h2 className="font-display text-[15px] font-semibold text-white">
                      Structured Action Forms
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Format and dispatch precise requests live to your MCP workflow.
                    </p>
                  </div>

                  <div className="inline-flex items-center p-1 rounded-xl bg-[#0b0b10] border border-white/[0.08] self-start sm:self-auto shrink-0">
                    {(
                      [
                        { id: 'tax', label: 'Tax Calculator' },
                        { id: 'interview', label: 'Schedule Interview' },
                      ] as const
                    ).map((tab) => {
                      const active = activeForm === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveForm(tab.id)}
                          className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="console-form-tab"
                              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                              className="absolute inset-0 rounded-lg bg-indigo-500/22 border border-indigo-400/35"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {tab.id === 'tax' ? (
                              <Calculator className="w-3.5 h-3.5 text-indigo-300" />
                            ) : (
                              <CalendarPlus className="w-3.5 h-3.5 text-violet-300" />
                            )}
                            <span>{tab.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {activeForm === 'tax' ? (
                    <motion.form
                      key="tax-form"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      onSubmit={handleSubmitTax}
                      className="pt-4 space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                        <div className="md:col-span-5">
                          <label
                            htmlFor="console-tax-input"
                            className="block text-xs font-medium text-zinc-200 mb-1.5"
                          >
                            Gross {taxPeriod === 'monthly' ? 'Monthly' : 'Annual'} Salary (PKR)
                          </label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">
                              PKR
                            </span>
                            <input
                              id="console-tax-input"
                              type="number"
                              min="1"
                              step="1000"
                              value={taxAmount}
                              onChange={(e) => {
                                setTaxAmount(e.target.value);
                                if (taxError) setTaxError('');
                              }}
                              className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b10] pl-12 pr-3.5 py-2.5 font-mono tabular-nums text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="md:col-span-3">
                          <span className="block text-xs font-medium text-zinc-200 mb-1.5">
                            Pay Period
                          </span>
                          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0b0b10] border border-white/[0.08] h-[42px]">
                            {(['monthly', 'annual'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setTaxPeriod(opt)}
                                className={`rounded-lg text-[11.5px] font-medium capitalize transition-colors ${
                                  taxPeriod === opt
                                    ? 'bg-indigo-500/22 text-white border border-indigo-400/30'
                                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                                }`}
                              >
                                {opt === 'monthly' ? 'Mo' : 'Yr'}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="md:col-span-4">
                          <span className="block text-xs font-medium text-zinc-200 mb-1.5">
                            {taxPeriod === 'monthly' ? 'Annualized Gross' : 'Monthly Equivalent'}
                          </span>
                          <div className="h-[42px] rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 flex items-center font-mono tabular-nums text-sm font-medium text-indigo-200">
                            {taxValid
                              ? taxPeriod === 'monthly'
                                ? formatPKR(annualTaxGross)
                                : formatPKR(monthlyTaxGross)
                              : '—'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {TAX_PRESETS_PKR.map((preset) => {
                            const val = taxPeriod === 'annual' ? preset * 12 : preset;
                            const label =
                              taxPeriod === 'annual'
                                ? `${(val / 1000000).toFixed(1)}M`
                                : `${(val / 1000).toFixed(0)}k`;
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  setTaxAmount(String(val));
                                  if (taxError) setTaxError('');
                                }}
                                className="px-2.5 py-1 rounded-lg border border-white/[0.08] bg-white/[0.02] hover:bg-indigo-500/15 hover:border-indigo-400/35 font-mono text-[11px] text-zinc-300 hover:text-white transition-colors tabular-nums"
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
                          <input
                            type="text"
                            value={taxNotes}
                            onChange={(e) => setTaxNotes(e.target.value)}
                            placeholder="Optional notes (e.g. bonus)"
                            className="hidden sm:block w-44 rounded-xl border border-white/[0.08] bg-[#0b0b10] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/50 focus:outline-none"
                          />
                          <motion.button
                            type="submit"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={isLoading}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-gradient text-xs font-semibold text-white shadow-[0_4px_18px_rgba(99,102,241,0.35)] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Calculate FY 2026–27 Tax</span>
                          </motion.button>
                        </div>
                      </div>

                      {taxError && <p className="text-xs text-amber-300">{taxError}</p>}
                    </motion.form>
                  ) : (
                    <motion.form
                      key="interview-form"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      onSubmit={handleSubmitInterview}
                      className="pt-4 space-y-3.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label
                            htmlFor="con-cand-name"
                            className="block text-xs font-medium text-zinc-200 mb-1"
                          >
                            Candidate Name
                          </label>
                          <input
                            id="con-cand-name"
                            type="text"
                            value={candName}
                            onChange={(e) => {
                              setCandName(e.target.value);
                              if (intError) setIntError('');
                            }}
                            placeholder="Ali Raza"
                            className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b10] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="con-cand-email"
                            className="block text-xs font-medium text-zinc-200 mb-1"
                          >
                            Email Address
                          </label>
                          <input
                            id="con-cand-email"
                            type="email"
                            value={candEmail}
                            onChange={(e) => {
                              setCandEmail(e.target.value);
                              if (intError) setIntError('');
                            }}
                            placeholder="ali.raza@example.com"
                            className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b10] px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="con-cand-role"
                            className="block text-xs font-medium text-zinc-300 mb-1"
                          >
                            Role (optional)
                          </label>
                          <input
                            id="con-cand-role"
                            type="text"
                            value={candRole}
                            onChange={(e) => setCandRole(e.target.value)}
                            placeholder="Backend Engineer"
                            className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b10] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-3">
                          <label
                            htmlFor="con-int-date"
                            className="block text-xs font-medium text-zinc-200 mb-1"
                          >
                            Date
                          </label>
                          <input
                            id="con-int-date"
                            type="date"
                            value={intDate}
                            onChange={(e) => setIntDate(e.target.value)}
                            className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b10] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-violet-400/60 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label
                            htmlFor="con-int-time"
                            className="block text-xs font-medium text-zinc-200 mb-1"
                          >
                            Time (PKT)
                          </label>
                          <input
                            id="con-int-time"
                            type="time"
                            value={intTime}
                            onChange={(e) => setIntTime(e.target.value)}
                            className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b10] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-violet-400/60 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <span className="block text-xs font-medium text-zinc-300 mb-1">
                            Duration
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {(['30', '45', '60'] as const).map((min) => (
                              <button
                                key={min}
                                type="button"
                                onClick={() => setIntDuration(min)}
                                className={`py-2 rounded-lg font-mono text-[11px] font-medium border transition-colors ${
                                  intDuration === min
                                    ? 'bg-violet-500/20 text-white border-violet-400/35'
                                    : 'bg-[#0b0b10] text-zinc-400 border-white/[0.08] hover:text-zinc-200'
                                }`}
                              >
                                {min}m
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="sm:col-span-3 flex justify-end">
                          <motion.button
                            type="submit"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={isLoading}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-gradient text-xs font-semibold text-white shadow-[0_4px_18px_rgba(99,102,241,0.35)] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Book Slot</span>
                          </motion.button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={intNotes}
                        onChange={(e) => setIntNotes(e.target.value)}
                        placeholder="Optional interview notes or panel link..."
                        className="w-full rounded-xl border border-white/[0.08] bg-[#0b0b10] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-violet-400/50 focus:outline-none"
                      />

                      {intError && <p className="text-xs text-amber-300">{intError}</p>}
                    </motion.form>
                  )}
                </AnimatePresence>
              </section>

              {/* Quick Action Triggers Grid */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-[15px] font-semibold text-white">
                    Quick Action Triggers
                  </h2>
                  <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                    {QUICK_ACTIONS.length} workflows
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {QUICK_ACTIONS.map((action) => {
                    const isRunning = isLoading && activeActionId === action.id;
                    return (
                      <motion.button
                        key={action.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.985 }}
                        disabled={isLoading}
                        onClick={() => onTriggerAction(action)}
                        className={`group text-left rounded-2xl p-4 border transition-all disabled:opacity-55 disabled:cursor-not-allowed ${
                          isRunning
                            ? 'bg-indigo-500/12 border-indigo-400/40 shadow-[0_0_24px_rgba(99,102,241,0.16)]'
                            : 'glass-panel hover:border-indigo-400/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-500/12 border border-indigo-400/20">
                            {isRunning ? (
                              <Loader2 className="w-4 h-4 text-indigo-300 animate-spin" />
                            ) : (
                              renderActionIcon(action.icon, isRunning)
                            )}
                          </span>
                          <span className="text-[10.5px] font-mono text-zinc-500 group-hover:text-indigo-300 transition-colors text-right leading-tight">
                            {action.service}
                          </span>
                        </div>
                        <div className="mt-3 font-display text-[13.5px] font-semibold text-white leading-snug">
                          {action.label}
                        </div>
                        <div className="mt-1 text-[11.5px] text-zinc-400 leading-relaxed line-clamp-2">
                          {action.subtitle}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>

              {/* Live Tool Execution Cards */}
              <section>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-[15px] font-semibold text-white">
                      Execution Log &amp; Live Output
                    </h2>
                    <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                      {toolLogs.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isLoading && (
                      <button
                        type="button"
                        onClick={onStopRequest}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.09] text-[11px] font-medium text-zinc-200 transition-colors"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        <span>Stop</span>
                      </button>
                    )}
                    {toolLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearLogs}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Clear Log</span>
                      </button>
                    )}
                  </div>
                </div>

                {toolLogs.length === 0 ? (
                  <div className="glass-panel rounded-2xl p-8 text-center">
                    <Wrench className="w-6 h-6 text-zinc-600 mx-auto mb-2.5" />
                    <p className="text-sm font-medium text-zinc-300">No executions yet</p>
                    <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto leading-relaxed">
                      Run any Quick Action, submit a structured form above, or trigger a tool on the
                      right. Live webhook results appear here and sync automatically with AI Chatbot.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <AnimatePresence initial={false}>
                      {toolLogs.map((log) => {
                        const isExpanded = expandedLogIds[log.id] ?? true;
                        return (
                          <motion.div
                            key={log.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.22 }}
                            className={`rounded-2xl border overflow-hidden ${
                              log.status === 'error'
                                ? 'border-amber-500/25 bg-amber-500/[0.04]'
                                : log.status === 'running'
                                  ? 'border-indigo-400/35 bg-indigo-500/[0.05]'
                                  : 'glass-panel'
                            }`}
                          >
                            {/* Card header */}
                            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06]">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {log.status === 'running' && (
                                  <Loader2 className="w-4 h-4 text-indigo-300 animate-spin shrink-0" />
                                )}
                                {log.status === 'success' && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                )}
                                {log.status === 'error' && (
                                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[13px] font-semibold text-white truncate">
                                      {log.actionLabel}
                                    </span>
                                    {log.toolName && (
                                      <span className="font-mono text-[11px] text-indigo-300/90">
                                        {log.toolName}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-zinc-500 font-mono tabular-nums mt-0.5">
                                    {formatTimeShort(log.startedAt)}
                                    {log.status === 'running' && (
                                      <span className="text-indigo-300"> · {currentStep}</span>
                                    )}
                                    {typeof log.durationMs === 'number' && (
                                      <span> · {(log.durationMs / 1000).toFixed(1)}s</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {log.status === 'success' && log.response && (
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(log.id, log.response || '')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                                  >
                                    {copiedId === log.id ? (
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
                                )}

                                {log.status === 'error' && (
                                  <button
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => onRetryLog(log)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 text-[11px] font-medium text-amber-100 transition-colors disabled:opacity-50"
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    <span>Retry</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={onViewInChat}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/[0.09] bg-white/[0.03] hover:bg-indigo-500/15 hover:border-indigo-400/30 text-[11px] font-medium text-zinc-200 hover:text-white transition-colors"
                                >
                                  <span>View in Chat</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>

                                {(log.response || log.errorMessage) && (
                                  <button
                                    type="button"
                                    onClick={() => toggleExpandLog(log.id)}
                                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                                    aria-label={isExpanded ? 'Collapse output' : 'Expand output'}
                                  >
                                    {isExpanded ? (
                                      <ChevronUp className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Body */}
                            {log.status === 'running' && (
                              <div className="px-4 py-3.5 relative overflow-hidden">
                                <div className="absolute inset-0 pointer-events-none">
                                  <div className="animate-shimmer h-full w-1/2 bg-gradient-to-r from-transparent via-indigo-400/[0.08] to-transparent" />
                                </div>
                                <p className="relative text-xs text-zinc-300 font-mono truncate">
                                  POST → {log.prompt}
                                </p>
                              </div>
                            )}

                            {log.status === 'success' && isExpanded && log.response && (
                              <div className="px-4 py-3.5 max-h-[380px] overflow-y-auto obsidian-scroll">
                                <MarkdownMessage content={log.response} />
                              </div>
                            )}

                            {log.status === 'error' && isExpanded && log.errorMessage && (
                              <div className="px-4 py-3 text-xs text-amber-100/90 leading-relaxed">
                                {log.errorMessage}
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </section>
            </div>

            {/* RIGHT COLUMN: Connected Tools Registry (12) */}
            <aside className="xl:col-span-4 glass-panel rounded-2xl p-4 sm:p-5 xl:sticky xl:top-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-display text-[15px] font-semibold text-white">
                    Connected Tools ({CONNECTED_TOOLS.length})
                  </h2>
                  <p className="text-[11.5px] text-zinc-400 mt-0.5">
                    11 MCP Server tools + RAG Vector Store
                  </p>
                </div>
              </div>

              {/* Filter pills */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {TOOL_FILTERS.map((cat) => {
                  const active = toolFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setToolFilter(cat)}
                      className={`relative px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 bg-white/[0.025] border border-white/[0.06]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="console-tool-filter"
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-indigo-500/22 border border-indigo-400/35"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <ul className="space-y-2 max-h-[540px] overflow-y-auto obsidian-scroll pr-1">
                {filteredTools.map((tool) => (
                  <li
                    key={tool.id}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.11] p-3 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                          <span className="font-mono text-[12px] font-medium text-white truncate">
                            {tool.name}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5 pl-3.5">
                          {tool.service}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          onRunPrompt(tool.samplePrompt, `Tool · ${tool.name}`, {
                            toolName: tool.name,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-indigo-500/20 hover:border-indigo-400/35 text-[10.5px] font-medium text-zinc-300 hover:text-white transition-colors disabled:opacity-45 shrink-0"
                        title={`Run sample prompt with ${tool.name}`}
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>Run</span>
                      </button>
                    </div>
                    <p className="text-[11.5px] text-zinc-400 mt-2 pl-3.5 leading-relaxed">
                      {tool.description}
                    </p>
                  </li>
                ))}
              </ul>

              {/* Persistent session ID footer */}
              <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10.5px] text-zinc-500">Persistent Session ID</span>
                  <span className="block font-mono text-[11px] text-zinc-300 truncate tabular-nums">
                    {sessionId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('session-id', sessionId)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
                  aria-label="Copy session ID"
                  title="Copy Session ID"
                >
                  {copiedId === 'session-id' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
