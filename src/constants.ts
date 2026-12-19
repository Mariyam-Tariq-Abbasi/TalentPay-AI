import type { ConnectedTool, QuickAction } from './types';

export const DEFAULT_WEBHOOK_URL =
  'https://mtaa.app.n8n.cloud/webhook/17a79f88-859c-4758-b3dd-ba89c72265ab';

export const STORAGE_KEYS = {
  WEBHOOK_URL: 'talentpay_webhook_url_v1',
  SESSION_ID: 'talentpay_session_id_v1',
  MESSAGES: 'talentpay_messages_v1',
} as const;

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'show-candidates',
    label: 'Show Candidates',
    subtitle: 'Google Sheets',
    icon: 'users',
    prompt:
      'Retrieve all candidates from the Google Sheets tracker using Get Candidates and present them in a clean markdown table with their name, email, role, stage/status, and interview details.',
    loadingSteps: [
      'Querying MCP Server...',
      'Reading Candidate Sheet...',
      'Formatting records...',
    ],
  },
  {
    id: 'search-resumes',
    label: 'Search Resumes',
    subtitle: 'Google Drive',
    icon: 'file-search',
    prompt:
      'Search Google Drive for candidate resumes and CV files. List the filenames, matching candidate names if visible, file types, last modified dates, and clickable Drive links.',
    loadingSteps: [
      'Querying MCP Server...',
      'Searching Google Drive...',
      'Indexing resume links...',
    ],
  },
  {
    id: 'check-slots',
    label: 'Check Calendar Slots',
    subtitle: 'Dec 2026, PKT · Event IDs',
    icon: 'calendar-clock',
    prompt:
      'Check Google Calendar for December 2026 (PKT, UTC+5). Show existing scheduled interviews with their exact real Event IDs, dates, times, attendees, and list open 30-minute interview slots.',
    loadingSteps: [
      'Querying MCP Server...',
      'Checking Calendar...',
      'Listing Event IDs...',
    ],
  },
  {
    id: 'schedule-ali',
    label: 'Schedule Interview',
    subtitle: '30-min Ali Raza test booking',
    icon: 'calendar-plus',
    prompt:
      'Schedule a 30-minute test interview for Ali Raza (ali.raza@example.com) in December 2026 during an available weekday slot in PKT (UTC+5). First check open slots, book the event, update the Google Sheet if appropriate, and return the real Event ID, exact PKT date/time, and confirmation details.',
    loadingSteps: [
      'Querying MCP Server...',
      'Checking Calendar...',
      'Booking 30-min slot...',
    ],
  },
  {
    id: 'cancel-notify',
    label: 'Cancel & Notify Candidate',
    subtitle: 'Event + Sheet + Gmail',
    icon: 'calendar-x',
    prompt:
      'Find the upcoming test interview for Ali Raza on Google Calendar, retrieve its real Event ID, cancel it, update the candidate status in Google Sheets to Cancelled, and send a polite cancellation & reschedule invitation email via Gmail. Confirm each action clearly with the real Event ID.',
    loadingSteps: [
      'Querying MCP Server...',
      'Checking Calendar...',
      'Updating Sheet & Gmail...',
    ],
  },
  {
    id: 'calculate-tax',
    label: 'Pakistan Salary Tax',
    subtitle: 'FY 2026–27 · PKR 250,000/mo',
    icon: 'calculator',
    prompt:
      'Use calculate_salary_tax to compute the FY 2026–27 Pakistan salaried income tax for a gross monthly salary of PKR 250,000. Present a clear markdown table showing annual gross income, tax slab applied, annual tax, monthly tax deduction, effective tax rate, and monthly/annual net take-home pay in PKR.',
    loadingSteps: [
      'Querying MCP Server...',
      'Calculating Tax...',
      'Verifying FY 2026–27 slabs...',
    ],
  },
  {
    id: 'salary-benchmark',
    label: 'Market Salary Benchmark',
    subtitle: 'Tavily Web Search',
    icon: 'globe',
    prompt:
      'Use Tavily web search to benchmark current 2026 monthly salary ranges in PKR for Senior Software Engineers, Product Managers, and AI/ML Engineers in Pakistan (Lahore, Karachi, Islamabad, and remote USD-converted). Present a concise markdown table with source links.',
    loadingSteps: [
      'Querying MCP Server...',
      'Running Tavily search...',
      'Synthesizing benchmarks...',
    ],
  },
  {
    id: 'recent-emails',
    label: 'Check Recent HR Emails',
    subtitle: 'Gmail Inbox',
    icon: 'mail',
    prompt:
      'Fetch the most recent HR and recruiting emails from Gmail using Get many messages. Summarize sender, subject, date, and any required follow-up actions in a clean markdown table.',
    loadingSteps: [
      'Querying MCP Server...',
      'Reading Gmail inbox...',
      'Summarizing threads...',
    ],
  },
];

export const CONNECTED_TOOLS: ConnectedTool[] = [
  { id: 'search-files', name: 'Search files', service: 'Google Drive', category: 'Workspace' },
  { id: 'tavily-mcp', name: 'Tavily MCP', service: 'Web Search', category: 'Research' },
  { id: 'get-messages', name: 'Get many messages', service: 'Gmail', category: 'Workspace' },
  { id: 'get-candidates', name: 'Get Candidates', service: 'Google Sheets', category: 'Workspace' },
  { id: 'append-row', name: 'Append or update row', service: 'Google Sheets', category: 'Workspace' },
  { id: 'check-slots', name: 'Check Slots', service: 'Google Calendar', category: 'Workspace' },
  { id: 'schedule-interview', name: 'Schedule Interview', service: 'Google Calendar', category: 'Workspace' },
  { id: 'calc-tax', name: 'calculate_salary_tax', service: 'FY 2026–27 Engine', category: 'Finance' },
  { id: 'calculator', name: 'Calculator', service: 'Precision Math', category: 'Finance' },
  { id: 'cancel-reschedule', name: 'Cancel/Reschedule', service: 'Google Calendar', category: 'Workspace' },
  { id: 'send-message', name: 'Send a message', service: 'Gmail', category: 'Workspace' },
];

export function deriveLoadingSteps(prompt: string, actionId?: string): string[] {
  if (actionId) {
    const found = QUICK_ACTIONS.find((a) => a.id === actionId);
    if (found) return found.loadingSteps;
  }

  const lower = prompt.toLowerCase();
  if (lower.includes('tax') || lower.includes('pkr') || lower.includes('salary slip')) {
    return ['Querying MCP Server...', 'Calculating Tax...', 'Preparing breakdown...'];
  }
  if (lower.includes('calendar') || lower.includes('slot') || lower.includes('schedule') || lower.includes('interview') || lower.includes('cancel') || lower.includes('reschedule')) {
    return ['Querying MCP Server...', 'Checking Calendar...', 'Syncing event details...'];
  }
  if (lower.includes('resume') || lower.includes('cv') || lower.includes('drive') || lower.includes('file')) {
    return ['Querying MCP Server...', 'Searching Google Drive...', 'Gathering file links...'];
  }
  if (lower.includes('email') || lower.includes('gmail') || lower.includes('inbox') || lower.includes('notify')) {
    return ['Querying MCP Server...', 'Checking Gmail...', 'Drafting response...'];
  }
  if (lower.includes('benchmark') || lower.includes('market') || lower.includes('tavily') || lower.includes('search')) {
    return ['Querying MCP Server...', 'Running Tavily search...', 'Compiling market data...'];
  }
  if (lower.includes('candidate') || lower.includes('sheet')) {
    return ['Querying MCP Server...', 'Reading Candidate Sheet...', 'Organizing rows...'];
  }

  return ['Querying MCP Server...', 'Checking Calendar...', 'Calculating Tax...'];
}

export const TAX_PRESETS_PKR = [150000, 250000, 400000, 650000, 1000000];
