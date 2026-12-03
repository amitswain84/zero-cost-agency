<div align="center">

# ⚡ zero-cost-agency

**Turn VS Code + Kilo Code into an autonomous, rate-limit-proof SaaS engineering agency—powered by merged free AI model tiers, LSP semantic navigation, 18 precision skills, and 10 pre-wired MCP servers.**

[![Use This Template](https://shields.io)](https://github.com)
[![Powered by Kilo Code](https://shields.io)](https://kilo.ai)
[![Router: LiteLLM](https://shields.io)](https://github.com)

[Quick Start](#-quick-start) • [Architecture](#-architecture) • [Agency Roles](#-1-the-5-role-ai-dev-team) • [MCP Stack](#-2-the-10-pre-wired-saas-mcp-servers) • [Skills](#-3-the-18-layered-precision-skills)

</div>

---

## 🎯 Overview & Architecture

`zero-cost-agency` is a template designed to run an autonomous SaaS engineering agency inside VS Code and Kilo Code, utilizing local model failover, LSP semantic navigation, and pre-configured AI subagent roles. For full implementation details, view the repository on [GitHub](https://github.com).

## 🚀 Quick Start

### Prerequisites
* **VS Code** with the **[Kilo Code](https://kilo.ai)** extension
* **Node.js v20+**
* **`uv`** (Python package runner)

### 1. Create Your Project
Clone the repository or use the GitHub template:
```bash
git clone https://github.com my-saas
cd my-saas
```

### 2. Run the Interactive Setup Wizard
```bash
node setup.js
```
The wizard configures your environment, API keys, LiteLLM, and Kilo Code settings.

### 3. Open in VS Code
```bash
code .
```
Allow automatic folder tasks to start the LiteLLM failover router at `http://localhost:4000`.

---
## 🤖 1. The 5-Role AI Dev Team

The system operates across five specialized modes: `plan` (Chief Architect), `code` (Senior Builder), `debug` (Root-Cause Fixer), `frontend` (UI / shadcn Specialist), and `qa-tester` (Automated QA Subagent).

---

## 🔌 2. The 10 Pre-Wired SaaS MCP Servers

The setup includes four core Model Context Protocol (MCP) servers enabled by default (`serena`, `context7`, `chrome-devtools`, and `shadcn`), plus six specialized SaaS MCPs pre-wired in `.kilo/kilo.jsonc` for optional toggling (`playwright`, `github`, `supabase`, `stripe`, `cloudflare`, and `vercel`).

---
## 🧠 3. The 18 Layered Precision Skills

Skills are stored in `.kilo/skills/` and load lazily on demand, covering SaaS Backend & Data, Frontend & Deployment, and Agency Orchestration & Context Discipline.

---

## 📂 Repository Structure

The repository includes agency modes, LiteLLM pools, rules, and configuration files like `AGENTS.md`, `setup.js`, and `README.md`.

---

## 📋 Daily Agency Workflow

1. **Architect First:** Write `SPEC.md` and `STATE.md` in **`plan`** mode.
2. **Delegate & Build:** Implement tasks in **`code`** or **`frontend`** mode and verify with **`qa-tester`**.
3. **Relay With Frontier Models:** Use Google Antigravity or Claude Code with shared project context.

---

## 🙏 Credits & Ecosystem

Built using open-source contributions from [Kilo Code](https://kilo.ai), [OpenCode](https://opencode.ai), [LiteLLM](https://github.com), and related open-source ecosystem projects.
