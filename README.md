# TalentPay AI — HR & Finance Command Center

An automated, AI-powered HR and Finance Command Center built with **n8n**, **Model Context Protocol (MCP)**, **RAG**, and a **Vercel-hosted web interface**. TalentPay AI streamlines payroll tax calculations (Pakistan FY 2026–27), HR policy lookups, market salary research, candidate tracking, Google Drive document retrieval, and interview scheduling in **PKT (UTC+5)**.

**Live App:** [talent-pay-ai-f4zc.vercel.app](https://talent-pay-ai-f4zc.vercel.app/)  
**Repository:** [Mariyam-Tariq-Abbasi/TalentPay-AI](https://github.com/Mariyam-Tariq-Abbasi/TalentPay-AI)

---

## Key Features

- **Conversational AI Agent (MCP-Powered):** Natural-language interface connected to a production n8n MCP server handling multi-tool queries in a single turn.
- **HR Knowledge Base (RAG):** Instant lookup of canonical company policies using a vector store (`hr_finance_kb`):
  - **Annual Leave:** 20 paid working days per calendar year (accrued monthly).
  - **Sick Leave:** 10 paid days per year (medical certificate required after 2 consecutive days).
  - **Notice Period:** 30 calendar days for confirmed employees; 7 days during the 3-month probation period.
- **Pakistan FY 2026–27 Tax Engine:** Accurate gross-to-net and net-to-gross income tax calculations using FY 2026–27 PKR salary slabs.
- **Structured Action Forms:** Direct UI forms for:
  - **Tax Calculator** (monthly/annual PKR inputs with live annualized equivalents).
  - **Schedule Interview** (30-minute PKT slots dispatched live to the MCP workflow).
- **MCP Command Telemetry:** Real-time dashboard displaying active tool runs, connected status, tax engine version, and timezone (`Asia/Karachi`, PKT UTC+5).
- **Google Workspace & Web Integration:** Connected to Google Drive, Google Sheets, Google Calendar (with automatic standard business-hour fallback), Gmail, and Tavily web search for live market salary benchmarks.

---

## Connected Tools (8 Verified)

| Tool | Purpose |
|---|---|
| **Chat / AI Agent** | Orchestrates multi-step HR & Finance requests |
| **RAG (`Simple Vector Store`)** | Retrieves company HR, leave, and notice policies |
| **Tax Engine (`calculate_salary_tax`)** | Pakistan FY 2026–27 PKR tax & net/gross calculations |
| **Google Sheets** | Manages candidate tracking and payroll templates |
| **Google Drive** | Searches and lists candidate resumes & HR documents |
| **Gmail** | Drafts and sends candidate/HR communications |
| **Tavily Search** | Fetches live Pakistan AI/Automation salary market ranges |
| **Google Calendar** | Checks real Event IDs & offers available PKT interview slots |

---

## Architecture
