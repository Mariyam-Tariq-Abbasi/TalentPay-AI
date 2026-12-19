import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, X } from 'lucide-react';
import { TAX_PRESETS_PKR } from '../constants';
import { formatPKR } from '../lib/webhook';

interface TaxModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitPrompt: (prompt: string, label: string) => void;
}

export function TaxModal({ isOpen, onClose, onSubmitPrompt }: TaxModalProps) {
  const [amount, setAmount] = useState('250000');
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const numeric = Number(amount.replace(/,/g, '').trim());
  const isValid = Number.isFinite(numeric) && numeric > 0;
  const monthlyValue = period === 'monthly' ? numeric : numeric / 12;
  const annualValue = period === 'annual' ? numeric : numeric * 12;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setError('Enter a valid gross salary amount in PKR greater than 0.');
      return;
    }

    const formattedInput = formatPKR(numeric);
    const lines = [
      `Use calculate_salary_tax to compute the FY 2026–27 Pakistan salaried income tax for a gross ${period} salary of ${formattedInput}.`,
      period === 'monthly'
        ? `(${formatPKR(annualValue)} annualized.)`
        : `(${formatPKR(monthlyValue)} monthly equivalent.)`,
      'Return a clear markdown table with annual gross income, applicable FY 2026–27 tax slab, annual tax, monthly tax deduction, effective tax rate, and monthly/annual net take-home pay in PKR.',
    ];
    if (notes.trim()) {
      lines.push(`Additional context: ${notes.trim()}`);
    }

    onSubmitPrompt(lines.join(' '), `Tax · ${formattedInput}/${period === 'monthly' ? 'mo' : 'yr'}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tax-modal-title"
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
            className="relative w-full max-w-md glass-panel-strong rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-400/25 text-indigo-300">
                  <Calculator className="w-4 h-4" />
                </span>
                <div>
                  <h2 id="tax-modal-title" className="font-display text-base font-semibold text-white">
                    Calculate Salary Tax
                  </h2>
                  <p className="text-xs text-zinc-400">Pakistan FY 2026–27 via MCP Tax Engine</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="Close tax modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Period toggle */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0b0b0f] border border-white/[0.07]">
                {(['monthly', 'annual'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPeriod(opt)}
                    className={`py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                      period === opt
                        ? 'bg-indigo-500/20 text-white border border-indigo-400/30'
                        : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                    }`}
                  >
                    {opt} Salary
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="pkr-salary-input" className="block text-xs font-medium text-zinc-200 mb-1.5">
                  Gross {period === 'monthly' ? 'Monthly' : 'Annual'} Salary (PKR)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">
                    PKR
                  </span>
                  <input
                    id="pkr-salary-input"
                    type="number"
                    min="1"
                    step="1000"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (error) setError('');
                    }}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] pl-12 pr-3.5 py-2.5 font-mono tabular-nums text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                    placeholder="250000"
                    autoFocus
                  />
                </div>
                {error && <p className="mt-1.5 text-xs text-amber-300">{error}</p>}

                {/* Quick presets */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {TAX_PRESETS_PKR.map((preset) => {
                    const display = period === 'annual' ? preset * 12 : preset;
                    const label =
                      period === 'annual'
                        ? `${(display / 1000000).toFixed(1)}M`
                        : `${(display / 1000).toFixed(0)}k`;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setAmount(String(display));
                          if (error) setError('');
                        }}
                        className="px-2.5 py-1 rounded-lg border border-white/[0.08] bg-white/[0.025] hover:bg-indigo-500/15 hover:border-indigo-400/30 font-mono text-[11px] text-zinc-300 hover:text-white transition-colors tabular-nums"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isValid && (
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">
                    {period === 'monthly' ? 'Annualized Gross' : 'Monthly Equivalent'}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-indigo-200">
                    {period === 'monthly' ? formatPKR(annualValue) : formatPKR(monthlyValue)}
                  </span>
                </div>
              )}

              <div>
                <label htmlFor="tax-notes-input" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Optional Notes / Allowances
                </label>
                <input
                  id="tax-notes-input"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., include bonus comparison or surcharge check"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60 focus:outline-none"
                />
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
                  Calculate via Webhook
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
