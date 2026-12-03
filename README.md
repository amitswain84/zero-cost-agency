<div align="center">

# ⚡ zero-cost-agency

**Turn VS Code + Kilo Code into a rate-limit-proof, multi-agent SaaS engineering agency—powered by merged free AI model tiers, LSP semantic navigation, 18 precision skills, and 10 pre-wired MCP servers.**

[![License: MIT](https://shields.io)](LICENSE)
[![Powered by Kilo Code](https://shields.io)](https://kilo.ai)
[![Router: LiteLLM](https://shields.io)](https://github.com)
[![Skills: ECC + Vercel + Anthropic](https://shields.io)](#3-the-18-layered-precision-skills)

[Quick Start](#-quick-start-2-minutes) • [Architecture](#-how-the-agency-works) • [Agency Roles](#-1-the-5-role-ai-dev-team) • [MCP Stack](#-2-the-10-pre-wired-saas-mcp-servers) • [Laptop Migration](#-moving-to-a-new-machine)

</div>

---

## 🎯 Why `zero-cost-agency` Exists

Building a complex multi-tenant SaaS with AI usually breaks in three places:
1. **Rate-Limit Walls:** Free API tiers throttle you mid-refactor (`429 Too Many Requests`), breaking your flow.
2. **Context Window Bloat:** Agents read entire 1,000-line files, burn tokens, hallucinate deprecated Next.js/Postgres syntax, and over-engineer simple features.
3. **Environment Lock-In:** Your prompts, MCP servers, and API configs stay trapped on one laptop.

**`zero-cost-agency`** solves all three in one portable Git template:
* **Merges Free & Pro Quotas:** A local **LiteLLM** failover router (`localhost:4000`) cascades automatically across **NVIDIA NIM**, **Groq**, **OpenRouter `:free`**, **Cerebras**, **Gemini**, and **`kilo/auto-free`**—or works out of the box with **zero API keys**.
* **Cuts Token Burn by ~70%:** **Serena LSP** navigates code by symbol instead of dumping full files, while **Karpathy anti-over-engineering rules** in `AGENTS.md` enforce minimal, surgical edits.
* **100% Portable:** Every rule, skill, MCP server, and VS Code auto-start task lives inside your repository. Moving to a new laptop takes one `git clone` and pasting `.env`.

---

## 🏗️ How the Agency Works

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         VS CODE + KILO CODE                             │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌──────────┐  ┌────────┐  │
│  │   PLAN    │  │   CODE    │  │   DEBUG   │  │ FRONTEND │  │   QA   │  │
│  │ Architect │  │  Builder  │  │ RootCause │  │shadcn/UI │  │Subagent│  │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └────┬─────┘  └───┬────┘  │
│        └──────────────┴──────────────┼─────────────┴────────────┘       │
│                                      ▼                                  │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │   MCP & SKILL LAYER (Context-Safe)                                │  │
│  │   • Active MCPs: Serena LSP • Context7 • Chrome DevTools • shadcn │  │
│  │   • On-Demand MCPs: GitHub • Supabase • Stripe • Cloudflare • etc │  │
│  │   • 18 Lazy-Loaded Skills (ECC Backend + Vercel + Anthropic UI)   │  │
│  └───────────────────────────────────┬───────────────────────────────┘  │
└──────────────────────────────────────┼──────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────┐
│            LOCAL LITELLM AUTO-FAILOVER ROUTER (localhost:4000)          │
│                                                                         │
│  agency-architect ──► Nemotron 3 Ultra 550B ──► DeepSeek R1 ──► OR Free │
│  agency-coder     ──► Qwen3-Coder 480B ──► DeepSeek V3.2 ──► Kimi K2    │
│  agency-fast      ──► Groq GPT-OSS 120B ──► Cerebras / Gemini Flash     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start (2 Minutes)

### Prerequisites
* **VS Code** with the **[Kilo Code](https://kilo.ai)** extension (**Pre-Release version** recommended)
* **Node.js v20+**
* **`uv`** (Python package runner for LiteLLM & Serena LSP):
  * **Windows:** `winget install --id=astral-sh.uv -e`
  * **macOS / Linux:** `curl -LsSf https://astral.sh | sh`

### 1. Clone & Run the Interactive Setup Wizard
```bash
git clone https://github.com my-saas
cd my-saas
node setup.js
```
The interactive `setup.js` wizard will:
* Prompt for whichever free API keys you have (**NVIDIA NIM, Groq, OpenRouter, Gemini, Cerebras**) — **press `Enter` to skip any key** (if you skip all keys, it configures Kilo Code to run purely on `kilo/auto-free`).
* Dynamically generate `.kilo/litellm.yaml` and `.kilo/kilo.jsonc` tailored to your exact keys and OS paths.
* Install `serena-agent` automatically via `uv` and let you toggle optional SaaS MCP servers.
* Optionally reset `.git` into a clean `main` branch for your new project.

### 2. Launch in VS Code
```bash
code .
```
When VS Code opens, click **Allow** if prompted to run automatic folder tasks—`.vscode/tasks.json` silently boots your LiteLLM failover router on `http://localhost:4000` in the background.

---

## 🤖 1. The 5-Role AI Dev Team

| Mode | Role | Default Model Pool | What It Does Best |
| :--- | :--- | :--- | :--- |
| **`plan`** | **Chief Architect** | `agency-architect` *(Nemotron 3 Ultra 550B / DeepSeek R1)* | Reads the codebase via Serena, writes `SPEC.md`, designs Postgres schemas, and breaks work into `STATE.md`. |
| **`code`** | **Senior Builder** | `agency-coder` *(Qwen3-Coder 480B / DeepSeek V3.2 / Kimi K2)* | Executes multi-file TypeScript/Python features, API routes, and migrations with automatic failover. |
| **`debug`** | **Root-Cause Fixer** | `agency-architect` *(DeepSeek R1 / Nemotron 550B)* | Inspects terminal stack traces and Chrome DevTools console/network logs to apply surgical fixes. |
| **`frontend`** | **UI / shadcn Specialist** | `agency-coder` *(Kimi K2 / Qwen3-Coder)* | Uses the `shadcn` MCP and `frontend-design` skill to build clean, accessible Tailwind interfaces. |
| **`qa-tester`** | **Automated QA Subagent** | `agency-fast` *(Groq GPT-OSS 120B / OpenRouter)* | Spawned automatically to write unit/E2E tests and verify zero type or lint errors. |

---

## 🔌 2. The 10 Pre-Wired SaaS MCP Servers

To prevent tool-schema bloat from eating your context window, **4 core MCPs are enabled by default** and **6 specialized SaaS MCPs are pre-wired** in `.kilo/kilo.jsonc` ready for 1-click toggling in Kilo's MCP panel:

| MCP Server | Default State | Purpose |
| :--- | :---: | :--- |
| **`serena`** | **ON** | IDE-grade LSP symbol navigation (`find_symbol`) — saves ~70% of file-reading tokens. |
| **`context7`** | **ON** | Injects live, version-accurate framework documentation (Next.js, Drizzle, Tailwind, etc.). |
| **`chrome-devtools`** | **ON** | Lets `debug` and `frontend` inspect live browser console errors, DOM, and network requests. |
| **`shadcn`** | **ON** | Queries the live shadcn/ui component registry and Tailwind tokens directly. |
| **`playwright`** | Off *(Toggle ON for E2E)* | Headless browser automation for end-to-end signup, checkout, and dashboard tests. |
| **`github`** | Off *(Optional)* | Branch creation, Pull Requests, issue triage, and CI build log inspection. |
| **`supabase`** | Off *(Optional)* | Inspect live Postgres tables, indexes, and Row-Level Security (RLS) policies. |
| **`stripe`** | Off *(Optional)* | Scaffold SaaS subscription plans, checkout sessions, and webhook handlers. |
| **`cloudflare`** | Off *(Optional)* | Manage Workers, R2 storage, KV, and edge deployment logs. |
| **`vercel`** | Off *(Optional)* | Inspect preview deployments and production runtime build logs. |

---

## 🧠 3. The 18 Layered Precision Skills

Skills live inside `.kilo/skills/` and load **lazily on demand** (zero context overhead until invoked):

* **SaaS Backend & Data (`affaan-m/ECC`):** `postgres-patterns`, `database-migrations`, `api-design`, `backend-patterns`, `contract-first`
* **Frontend & Deployment (`vercel-labs` + `anthropics/skills`):** `vercel-react-best-practices`, `deploy-to-vercel`, `frontend-design`
* **Agency Orchestration & Context Discipline (`affaan-m/ECC`):** `dev-team`, `intent-driven-development`, `context-budget`, `strategic-compact`, `tdd-workflow`, `e2e-testing`, `verification-loop`, `security-review`, `coding-standards`, `continuous-learning-v2`

---

## 📋 Daily Agency Workflow

1. **Architect First:** Switch Kilo Code to **`plan`** mode and ask it to write `SPEC.md` and `STATE.md` before touching application files.
2. **Delegate & Build:** Switch to **`code`** (or **`frontend`**) and instruct the agent to implement tasks step-by-step while delegating verification to **`qa-tester`**.
3. **Relay With Frontier Models (Optional):** Using **Google Antigravity** (`Gemini 4 Neon` / `Hydrogen`) or **Claude Code**? Both read the exact same `AGENTS.md`, `SPEC.md`, and `STATE.md` files—just commit your Git progress before switching tools.

---

## 💻 Moving to a New Machine

1. **On Old Machine:** Push your repo to GitHub (`.env` is safely excluded by `.gitignore`) and back up `.env` in your password manager.
2. **On New Machine:**
   ```bash
   git clone https://github.com my-saas
   cd my-saas
   # Restore your backed-up .env file (or run `node setup.js`)
   uv tool install --python 3.12 serena-agent
   code .
   ```

---

## 🙏 Credits & Ecosystem
