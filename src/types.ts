export type ActiveView = 'chatbot' | 'console';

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
  | 'mail'
  | 'book-open';

export interface QuickAction {
  id: string;
  label: string;
  subtitle: string;
  service: string;
  prompt: string;
  icon: QuickActionIcon;
  loadingSteps: string[];
}

export type ToolCategory = 'Workspace' | 'Finance' | 'Research' | 'Knowledge Base';

export interface ConnectedTool {
  id: string;
  name: string;
  service: string;
  category: ToolCategory;
  description: string;
  samplePrompt: string;
}

export interface ChatDemoChip {
  id: string;
  label: string;
  hint: string;
  prompt: string;
  actionId?: string;
}

export type ExecutionStatus = 'running' | 'success' | 'error';

export interface ToolExecutionLog {
  id: string;
  actionLabel: string;
  toolName?: string;
  prompt: string;
  status: ExecutionStatus;
  startedAt: string;
  durationMs?: number;
  response?: string;
  errorMessage?: string;
  actionId?: string;
  messageId?: string;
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
