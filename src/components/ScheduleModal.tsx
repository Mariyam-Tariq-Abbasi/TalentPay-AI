import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, X } from 'lucide-react';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitPrompt: (prompt: string, label: string) => void;
}

export function ScheduleModal({ isOpen, onClose, onSubmitPrompt }: ScheduleModalProps) {
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [role, setRole] = useState('');
  const [date, setDate] = useState('2026-12-22');
  const [time, setTime] = useState('15:00');
  const [duration, setDuration] = useState<'30' | '45' | '60'>('30');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = candidateName.trim();
    const email = candidateEmail.trim();
    if (!name) {
      setError('Candidate name is required.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please enter a valid candidate email address.');
      return;
    }
    if (!date || !time) {
      setError('Please choose both a date and time (PKT).');
      return;
    }

    const parts = [
      `Schedule a ${duration}-minute interview for ${name} (${email})`,
      role.trim() ? `for the ${role.trim()} position` : '',
      `on ${date} at ${time} PKT (UTC+5).`,
      'First verify slot availability on Google Calendar, then create the event, update the candidate tracker row in Google Sheets, send a confirmation email via Gmail, and reply with the real Event ID and meeting details.',
    ];
    if (notes.trim()) {
      parts.push(`Notes: ${notes.trim()}`);
    }

    onSubmitPrompt(parts.filter(Boolean).join(' '), `Schedule · ${name}`);
    setCandidateName('');
    setCandidateEmail('');
    setRole('');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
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
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-400/25 text-violet-300">
                  <CalendarPlus className="w-4 h-4" />
                </span>
                <div>
                  <h2 id="schedule-modal-title" className="font-display text-base font-semibold text-white">
                    Schedule Interview
                  </h2>
                  <p className="text-xs text-zinc-400">Calendar booking in PKT (UTC+5) + Sheet sync</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="Close schedule modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cand-name" className="block text-xs font-medium text-zinc-200 mb-1.5">
                    Candidate Name
                  </label>
                  <input
                    id="cand-name"
                    type="text"
                    value={candidateName}
                    onChange={(e) => {
                      setCandidateName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Ali Raza"
                    autoFocus
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cand-role" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Role (optional)
                  </label>
                  <input
                    id="cand-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Senior Backend Engineer"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cand-email" className="block text-xs font-medium text-zinc-200 mb-1.5">
                  Candidate Email
                </label>
                <input
                  id="cand-email"
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => {
                    setCandidateEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="ali.raza@example.com"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="int-date" className="block text-xs font-medium text-zinc-200 mb-1.5">
                    Date
                  </label>
                  <input
                    id="int-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="int-time" className="block text-xs font-medium text-zinc-200 mb-1.5">
                    Time (PKT)
                  </label>
                  <input
                    id="int-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-zinc-300 mb-1.5">Duration</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['30', '45', '60'] as const).map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDuration(min)}
                      className={`py-1.5 rounded-lg font-mono text-xs font-medium transition-colors border ${
                        duration === min
                          ? 'bg-violet-500/20 text-white border-violet-400/35'
                          : 'bg-white/[0.02] text-zinc-400 border-white/[0.07] hover:text-zinc-200'
                      }`}
                    >
                      {min} min
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="int-notes" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Notes (optional)
                </label>
                <input
                  id="int-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Technical screen with engineering lead"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0b0b0f] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-violet-400/60 focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-amber-300">{error}</p>}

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
                  Schedule via Webhook
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
