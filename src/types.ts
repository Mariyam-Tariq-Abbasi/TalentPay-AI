export type MessageRole = 'user' | 'assistant' | 'error';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  actionLabel?: string;
  durationMs?: number;
  failedPrompt?: string;
  failedActionId?: string;
}

export type QuickActionIcon =
  | 'users'
  | 'file-search'
  | 'calendar-clock'
  | 'calendar-plus'
  | 'calendar-x'
  | 'calculator'
  | 'globe'
  | 'mail';

export interface QuickAction {
  id: string;
  label: string;
  subtitle: string;
  prompt: string;
  icon: QuickActionIcon;
  loadingSteps: string[];
}

export interface ConnectedTool {
  id: string;
  name: string;
  service: string;
  category: 'Workspace' | 'Finance' | 'Research';
}

export interface TaxFormData {
  amount: string;
  period: 'monthly' | 'annual';
  includeBreakdown: boolean;
  notes: string;
}

export interface InterviewFormData {
  candidateName: string;
  candidateEmail: string;
  role: string;
  date: string;
  time: string;
  duration: '30' | '45' | '60';
  notes: string;
}

export type ConnectionState = 'live' | 'busy' | 'error';
