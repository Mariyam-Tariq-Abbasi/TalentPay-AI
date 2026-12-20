import type { ChatDemoChip, ConnectedTool, QuickAction } from './types';

export const DEFAULT_WEBHOOK_URL =
  'https://mtaa.app.n8n.cloud/webhook/17a79f88-859c-4758-b3dd-ba89c72265ab';

export const STORAGE_KEYS = {
  WEBHOOK_URL: 'talentpay_webhook_url_v1',
  SESSION_ID: 'talentpay_session_id_v1',
  MESSAGES: 'talentpay_messages_v1',
  TOOL_LOGS: 'talentpay_tool_logs_v1',
} as const;

export const CHAT_DEMO_CHIPS: ChatDemoChip[] = [
  {
    id: 'demo-leave-policy',
    label: 'Annual leave policy kya hai?',
    hint: 'RAG / Vector Store',
    prompt: 'Annual leave policy kya hai?',
    actionId: 'hr-policy-rag',
  },
  {
    id: 'demo-tax-250k',
    label: '250,000 PKR gross salary ka tax nikalo',
    hint: 'Tax Engine',
    prompt: '250,000 PKR gross salary ka tax nikalo',
    actionId: 'calculate-tax',
  },
  {
    id: 'demo-slots',
    label: 'Kal interview ke liye free slots check karo',
    hint: 'Calendar',
    prompt: 'Kal interview ke liye free slots check karo',
    actionId: 'check-slots',
  },
  {
    id: 'demo-candidates',
    label: 'Candidates list dikhao',
    hint: 'Google Sheets',
    prompt: 'Candidates list dikhao',
    actionId: 'show-candidates',
  },
];

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'hr-policy-rag',
    label: 'Search HR Knowledge Base',
    subtitle: 'Annual leave, policies & handbook',
    service: 'RAG Vector Store',
    icon: 'book-open',
    prompt:
      'Search the HR Knowledge Base (RAG vector store) and summarize our annual leave policy, sick leave entitlement, probation terms, and approval workflow clearly with bullet points.',
    loadingSteps: [
      'Searching HR Knowledge Base...',
      'Querying MCP Server...',
      'Drafting policy answer...',
    ],
  },
  {
    id: 'show-candidates',
    label: 'Show Candidates',
    subtitle: 'Live applicant pipeline tracker',
    service: 'Google Sheets',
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
    subtitle: 'CV files & Drive links',
    service: 'Google Drive',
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
    subtitle: 'Dec 2026 PKT · Real Event IDs',
    service: 'Google Calendar',
    icon: 'calendar-clock',
    prompt:
      'Check Google Calendar for December 2026 (PKT, UTC+5). Show existing scheduled interviews with their exact real Event IDs, dates, times, attendees, and list open 30-minute interview slots.',
    loadingSteps: [
      'Checking Calendar...',
      'Querying MCP Server...',
      'Listing Event IDs...',
    ],
  },
  {
    id: 'schedule-ali',
    label: 'Schedule Interview',
    subtitle: '30-min Ali Raza test booking',
    service: 'Google Calendar',
    icon: 'calendar-plus',
    prompt:
      'Schedule a 30-minute test interview for Ali Raza (ali.raza@example.com) in December 2026 during an available weekday slot in PKT (UTC+5). First check open slots, book the event, update the Google Sheet if appropriate, and return the real Event ID, exact PKT date/time, and confirmation details.',
    loadingSteps: [
      'Checking Calendar...',
      'Querying MCP Server...',
      'Booking 30-min slot...',
    ],
  },
  {
    id: 'cancel-notify',
    label: 'Cancel & Notify Candidate',
    subtitle: 'Cancel event + Sheet + Gmail',
    service: 'Calendar · Sheet · Gmail',
    icon: 'calendar-x',
    prompt:
      'Find the upcoming test interview for Ali Raza on Google Calendar, retrieve its real Event ID, cancel it, update the candidate status in Google Sheets to Cancelled, and send a polite cancellation & reschedule invitation email via Gmail. Confirm each action clearly with the real Event ID.',
    loadingSteps: [
      'Checking Calendar...',
      'Querying MCP Server...',
      'Updating Sheet & Gmail...',
    ],
  },
  {
    id: 'calculate-tax',
    label: 'Pakistan Salary Tax',
    subtitle: 'FY 2026–27 · PKR 250,000/mo',
    service: 'Tax Engine',
    icon: 'calculator',
    prompt:
      'Use calculate_salary_tax to compute the FY 2026–27 Pakistan salaried income tax for a gross monthly salary of PKR 250,000. Present a clear markdown table showing annual gross income, tax slab applied, annual tax, monthly tax deduction, effective tax rate, and monthly/annual net take-home pay in PKR.',
    loadingSteps: [
      'Calculating Tax...',
      'Querying MCP Server...',
      'Verifying FY 2026–27 slabs...',
    ],
  },
  {
    id: 'salary-benchmark',
    label: 'Market Salary Benchmark',
    subtitle: '2026 Pakistan role ranges',
    service: 'Tavily Web Search',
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
    subtitle: 'Latest inbox summaries',
    service: 'Gmail Inbox',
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
  {
    id: 'hr-rag-vector',
    name: 'HR Knowledge Base',
    service: 'RAG Vector Store',
    category: 'Knowledge Base',
    description: 'Semantic policy lookup for leave, payroll rules, onboarding, and HR handbook docs.',
    samplePrompt: 'Annual leave policy kya hai?',
  },
  {
    id: 'search-files',
    name: 'Search files',
    service: 'Google Drive',
    category: 'Workspace',
    description: 'Find candidate resumes, offer letters, and HR documents in Drive.',
    samplePrompt: 'Search Google Drive for candidate resumes and share their links.',
  },
  {
    id: 'tavily-mcp',
    name: 'Tavily MCP',
    service: 'Web Search',
    category: 'Research',
    description: 'Live web research for market salary benchmarks and labor regulations.',
    samplePrompt: 'Use Tavily to benchmark 2026 Senior Software Engineer salaries in Pakistan in PKR.',
  },
  {
    id: 'get-messages',
    name: 'Get many messages',
    service: 'Gmail',
    category: 'Workspace',
    description: 'Retrieve recent HR, applicant, and interview emails from Gmail.',
    samplePrompt: 'Fetch the 5 most recent HR emails from Gmail and summarize them.',
  },
  {
    id: 'get-candidates',
    name: 'Get Candidates',
    service: 'Google Sheets',
    category: 'Workspace',
    description: 'Load all applicants, roles, stages, and contacts from the tracking sheet.',
    samplePrompt: 'Candidates list dikhao in a markdown table.',
  },
  {
    id: 'append-row',
    name: 'Append or update row',
    service: 'Google Sheets',
    category: 'Workspace',
    description: 'Add new candidates or update interview status inside Google Sheets.',
    samplePrompt: 'Check the current candidate tracker columns so we know what fields can be updated.',
  },
  {
    id: 'check-slots',
    name: 'Check Slots',
    service: 'Google Calendar',
    category: 'Workspace',
    description: 'Inspect busy blocks, real Event IDs, and free PKT interview slots.',
    samplePrompt: 'Check Calendar slots for December 2026 (PKT) and list real Event IDs.',
  },
  {
    id: 'schedule-interview',
    name: 'Schedule Interview',
    service: 'Google Calendar',
    category: 'Workspace',
    description: 'Create confirmed interview events in PKT (UTC+5) timezone.',
    samplePrompt: 'Check the next available 30-minute weekday slot in PKT before scheduling an interview.',
  },
  {
    id: 'calc-tax',
    name: 'calculate_salary_tax',
    service: 'FY 2026–27 Engine',
    category: 'Finance',
    description: 'Compute Pakistan FY 2026–27 salaried tax slabs, deductions, and net pay.',
    samplePrompt: '250,000 PKR gross salary ka FY 2026-27 tax nikalo.',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    service: 'Precision Math',
    category: 'Finance',
    description: 'Exact arithmetic for compensation packages, bonuses, and prorated pay.',
    samplePrompt: 'Calculate annual gross compensation and 15% performance bonus for PKR 320,000/month.',
  },
  {
    id: 'cancel-reschedule',
    name: 'Cancel/Reschedule',
    service: 'Google Calendar',
    category: 'Workspace',
    description: 'Cancel or move existing interviews using their exact Google Calendar Event ID.',
    samplePrompt: 'List upcoming interviews with their real Event IDs so I can cancel or reschedule one.',
  },
  {
    id: 'send-message',
    name: 'Send a message',
    service: 'Gmail',
    category: 'Workspace',
    description: 'Send candidate confirmations, updates, and cancellation notices via Gmail.',
    samplePrompt: 'Draft a polite interview confirmation email template for a shortlisted candidate.',
  },
];

export function deriveLoadingSteps(prompt: string, actionId?: string): string[] {
  if (actionId) {
    const found = QUICK_ACTIONS.find((a) => a.id === actionId);
    if (found) return found.loadingSteps;
  }

  const lower = prompt.toLowerCase();
  if (
    lower.includes('policy') ||
    lower.includes('leave') ||
    lower.includes('handbook') ||
    lower.includes('notice period') ||
    lower.includes('probation') ||
    lower.includes('rag') ||
    lower.includes('vector') ||
    lower.includes('chutti') ||
    lower.includes('annual')
  ) {
    return ['Searching HR Knowledge Base...', 'Querying MCP Server...', 'Drafting response...'];
  }
  if (
    lower.includes('tax') ||
    lower.includes('pkr') ||
    lower.includes('salary slip') ||
    lower.includes('tankhwa') ||
    lower.includes('nikalo')
  ) {
    return ['Calculating Tax...', 'Querying MCP Server...', 'Preparing breakdown...'];
  }
  if (
    lower.includes('calendar') ||
    lower.includes('slot') ||
    lower.includes('schedule') ||
    lower.includes('interview') ||
    lower.includes('cancel') ||
    lower.includes('reschedule') ||
    lower.includes('kal')
  ) {
    return ['Checking Calendar...', 'Querying MCP Server...', 'Syncing event details...'];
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
  if (lower.includes('candidate') || lower.includes('sheet') || lower.includes('list dikhao')) {
    return ['Querying MCP Server...', 'Reading Candidate Sheet...', 'Organizing rows...'];
  }

  return [
    'Querying MCP Server...',
    'Searching HR Knowledge Base...',
    'Checking Calendar...',
    'Calculating Tax...',
  ];
}

export const TAX_PRESETS_PKR = [150000, 250000, 400000, 650000, 1000000];
