# TalentPay AI — HR & Finance Command Center
An automated, AI-powered **HR and Finance Command Center** built with **n8n**, **Model Context Protocol (MCP)**, **RAG**, and a **Vercel-hosted web interface**. TalentPay AI streamlines payroll tax calculations (Pakistan FY 2026–27), HR policy lookups, live market salary research, candidate tracking, Google Drive document retrieval, and interview scheduling in **PKT (`UTC+5`, `Asia/Karachi`)**.

- **Live App:** [talent-pay-ai-f4zc.vercel.app](https://talent-pay-ai-f4zc.vercel.app/)
- **GitHub Repository:** [Mariyam-Tariq-Abbasi/TalentPay-AI](https://github.com/Mariyam-Tariq-Abbasi/TalentPay-AI)

---

## Key Features

- **Conversational AI Agent (MCP-Powered):** Natural-language interface connected to a production n8n MCP server handling multi-tool requests in a single turn.
- **HR Knowledge Base (RAG):** Instant retrieval of canonical company policies via vector store (`hr_finance_kb`):
  - **Annual Leave:** 20 paid working days per calendar year (accrued monthly).
  - **Sick Leave:** 10 paid days per year (medical certificate required after 2 consecutive days).
  - **Notice Period:** 30 calendar days for confirmed employees; 7 days during the 3-month probation period.
- **Pakistan FY 2026–27 Tax Engine:** Accurate gross-to-net and net-to-gross income tax calculations using FY 2026–27 PKR salary slabs.
- **Structured Action Forms:** Direct UI panels formatted and dispatched live to the MCP workflow:
  - **Tax Calculator:** Monthly/annual PKR inputs with live annualized equivalents.
  - **Schedule Interview:** 30-minute PKT interview slot booking connected to Google Calendar.
- **MCP Command Telemetry:** Real-time dashboard tracking active tool runs, live webhook status, tax engine version, and timezone (`Asia/Karachi`).
- **Google Workspace & Web Integration:** Seamless access to Google Drive, Google Sheets, Google Calendar (with standard business-hour fallback), Gmail, and Tavily web search.

---

## Connected Tools (8 Verified)

| Tool | Purpose |
|---|---|
| **Chat / AI Agent** | Orchestrates multi-step HR & Finance requests |
| **RAG (`Simple Vector Store`)** | Retrieves canonical HR, leave, and notice policies |
| **Tax Engine (`calculate_salary_tax`)** | Pakistan FY 2026–27 PKR tax & net/gross calculations |
| **Google Sheets** | Manages candidate tracking and payroll templates |
| **Google Drive** | Searches and lists candidate resumes & HR documents |
| **Gmail** | Drafts and sends candidate & HR communications |
| **Tavily Search** | Fetches live Pakistan AI/Automation salary market ranges |
| **Google Calendar** | Checks real Event IDs & offers available PKT interview slots |

---

## Architecture

```text
Vercel Frontend (React / Structured Action Forms / MCP Telemetry)
        │
        ▼  (HTTPS Webhook)
n8n Cloud MCP Server (mtaa.app.n8n.cloud)
        │
        ├── AI Agent + RAG Vector Store (HR Policies)
        ├── FY 2026–27 Pakistan Tax Calculator
        ├── Tavily Web Search
        └── Google Workspace (Calendar, Drive, Sheets, Gmail)
        ```
## Verification & Test Summary

All core end-to-end checks passed against the production webhook:

| Test Case | Status | Latency |
|---|---|---:|
| RAG — Annual/Sick Leave & Notice Policy | **PASS** | 13.2s |
| Tax Engine — Net PKR 200,000 → Gross PKR 225,556 | **PASS** | 21.4s |
| Combined RAG + Tax Multi-Tool Query | **PASS** | 26.1s |
| Tavily — Pakistan AI & Automation Engineer Salary Ranges | **PASS** | 44.1s |
| Google Calendar — Empty Range PKT Fallback (Mon–Fri, 9 AM–6 PM) | **PASS** | 18.2s |
| Google Drive — Resume & HR Document Search | **PASS** | 25.2s |

---

## Operational Notes

- **RAG Vector Store:** The current `Simple Vector Store` runs in-memory. After n8n restarts or idle resets, manually trigger the **`Load HR Knowledge Base`** workflow to reload policy embeddings.
- **Timezone:** All scheduling and availability checks operate in **PKT (`UTC+5`, `Asia/Karachi`)**.
- **Environment Security:** Keep webhook URLs, API keys, and OAuth credentials out of version control (store them in `.env` / Vercel & n8n environment variables).

---

## Author

**Mariyam Tariq Abbasi**  
[GitHub](https://github.com/Mariyam-Tariq-Abbasi)
