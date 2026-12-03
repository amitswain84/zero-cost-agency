#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');
const os = require('os');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, (ans) => res(ans.trim())));

const isWin = process.platform === 'win32';
const homeDir = os.homedir();

async function main() {
  console.log('\nðŸš€ Welcome to ZERO-COST-AGENCY Setup Wizard');
  console.log('==========================================');
  console.log('Press ENTER to skip any API key or optional MCP.\n');

  // 1. Collect Free / Pro API Keys
  const keys = {
    NVIDIA_API_KEY: await ask('1. NVIDIA NIM API Key (Free at ://nvidia.com): '),
    GROQ_API_KEY: await ask('2. Groq API Key (Free at ://groq.com): '),
    OPENROUTER_API_KEY: await ask('3. OpenRouter API Key (Free at openrouter.ai): '),
    GEMINI_API_KEY: await ask('4. Google Gemini Free Key (Optional, ://google.com): '),
    CEREBRAS_API_KEY: await ask('5. Cerebras API Key (Optional 1M tok/day, cloud.cerebras.ai): ')
  };

  // 2. Ask Which Optional SaaS MCPs to Enable
  console.log('\nðŸ”Œ Optional SaaS MCP Servers (Core: Serena, Context7, Chrome DevTools & shadcn are ON by default)');
  const enableGithub = (await ask('Enable GitHub Official MCP? (y/N): ')).toLowerCase() === 'y';
  const GITHUB_TOKEN = enableGithub ? await ask('   -> Enter GITHUB_TOKEN (ghp_...): ') : '';

  const enableSupabase = (await ask('Enable Supabase / Postgres MCP? (y/N): ')).toLowerCase() === 'y';
  const SUPABASE_ACCESS_TOKEN = enableSupabase ? await ask('   -> Enter SUPABASE_ACCESS_TOKEN: ') : '';

  const enableStripe = (await ask('Enable Stripe MCP? (y/N): ')).toLowerCase() === 'y';
  const STRIPE_SECRET_KEY = enableStripe ? await ask('   -> Enter STRIPE_SECRET_KEY (sk_test_...): ') : '';

  const enableCloudflare = (await ask('Enable Cloudflare MCP? (y/N): ')).toLowerCase() === 'y';
  const CLOUDFLARE_API_TOKEN = enableCloudflare ? await ask('   -> Enter CLOUDFLARE_API_TOKEN: ') : '';
  const CLOUDFLARE_ACCOUNT_ID = enableCloudflare ? await ask('   -> Enter CLOUDFLARE_ACCOUNT_ID: ') : '';

  const enableVercel = (await ask('Enable Vercel MCP? (y/N): ')).toLowerCase() === 'y';
  const enablePlaywright = (await ask('Enable Playwright E2E MCP right now? (y/N): ')).toLowerCase() === 'y';

  // 3. Write .env File
  const envLines = [
    ...Object.entries(keys).filter(([, v]) => v).map(([k, v]) => `${k}="${v}"`),
    GITHUB_TOKEN ? `GITHUB_TOKEN="${GITHUB_TOKEN}"` : '',
    SUPABASE_ACCESS_TOKEN ? `SUPABASE_ACCESS_TOKEN="${SUPABASE_ACCESS_TOKEN}"` : '',
    STRIPE_SECRET_KEY ? `STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY}"` : '',
    CLOUDFLARE_API_TOKEN ? `CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN}"` : '',
    CLOUDFLARE_ACCOUNT_ID ? `CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID}"` : ''
  ].filter(Boolean);

  fs.writeFileSync('.env', envLines.join('\n') + '\n');
  console.log('\nâœ… Saved .env safely (ignored by Git).');

  // 4. Dynamically Build .kilo/litellm.yaml Based on Entered Keys
  fs.mkdirSync('.kilo', { recursive: true });
  const architectModels = [];
  const coderModels = [];
  const fastModels = [];

  if (keys.NVIDIA_API_KEY) {
    architectModels.push(
      `  - model_name: agency-architect\n    litellm_params:\n      model: openai/nvidia/nemotron-3-ultra-550b-a55b\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`,
      `  - model_name: agency-architect\n    litellm_params:\n      model: openai/deepseek-ai/deepseek-r1-0528\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`
    );
    coderModels.push(
      `  - model_name: agency-coder\n    litellm_params:\n      model: openai/qwen/qwen3-coder-480b-a35b-instruct\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`,
      `  - model_name: agency-coder\n    litellm_params:\n      model: openai/deepseek-ai/deepseek-v3.2\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`,
      `  - model_name: agency-coder\n    litellm_params:\n      model: openai/moonshotai/kimi-k2-instruct\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`
    );
  }
  if (keys.OPENROUTER_API_KEY) {
    architectModels.push(`  - model_name: agency-architect\n    litellm_params:\n      model: openrouter/nvidia/nemotron-3-ultra-550b-a55b:free\n      api_key: os.environ/OPENROUTER_API_KEY`);
    coderModels.push(
      `  - model_name: agency-coder\n    litellm_params:\n      model: openrouter/qwen/qwen3-coder:free\n      api_key: os.environ/OPENROUTER_API_KEY`,
      `  - model_name: agency-coder\n    litellm_params:\n      model: openrouter/openrouter/free\n      api_key: os.environ/OPENROUTER_API_KEY`
    );
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: openrouter/openrouter/free\n      api_key: os.environ/OPENROUTER_API_KEY`);
  }
  if (keys.GEMINI_API_KEY) {
    architectModels.push(`  - model_name: agency-architect\n    litellm_params:\n      model: gemini/gemini-2.5-flash\n      api_key: os.environ/GEMINI_API_KEY`);
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: gemini/gemini-2.5-flash\n      api_key: os.environ/GEMINI_API_KEY`);
  }
  if (keys.GROQ_API_KEY) {
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: groq/openai/gpt-oss-120b\n      api_key: os.environ/GROQ_API_KEY`);
  }
  if (keys.CEREBRAS_API_KEY) {
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: cerebras/qwen-3-235b-a22b-instruct-2507\n      api_key: os.environ/CEREBRAS_API_KEY`);
  }

  const hasAnyKey = architectModels.length + coderModels.length + fastModels.length > 0;

  if (hasAnyKey) {
    // Ensure every pool has at least one model so LiteLLM never fails to start
    const allPool = [...coderModels, ...architectModels, ...fastModels];
    if (!architectModels.length) architectModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-architect'));
    if (!coderModels.length) coderModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-coder'));
    if (!fastModels.length) fastModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-fast'));

    const yaml = `model_list:\n${[...architectModels, ...coderModels, ...fastModels].join('\n')}\n\nrouter_settings:\n  routing_strategy: simple-shuffle\n  num_retries: 3\n  timeout: 60\n  allowed_fails: 1\n  cooldown_time: 60\n  fallbacks:\n    - {"agency-architect": ["agency-coder", "agency-fast"]}\n    - {"agency-coder": ["agency-architect", "agency-fast"]}\n    - {"agency-fast": ["agency-coder"]}\n\ngeneral_settings:\n  port: 4000\n`;
    fs.writeFileSync('.kilo/litellm.yaml', yaml);
    console.log('âœ… Built custom .kilo/litellm.yaml for your active API keys.');
  }

  // 5. Install Serena LSP Agent via uv & Resolve Exact Cross-Platform Binary Path
  console.log('\nðŸ” Configuring Serena LSP & MCP Servers...');
  let serenaBin = isWin ? path.join(homeDir, '.local', 'bin', 'serena.exe') : path.join(homeDir, '.local', 'bin', 'serena');
  try {
    const uvCmd = isWin && fs.existsSync(path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'uv.exe'))
      ? `"${path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links', 'uv.exe')}"`
      : 'uv';
    execSync(`${uvCmd} tool install --python 3.12 serena-agent`, { stdio: 'inherit' });
  } catch (e) {
    console.log('âš ï¸ Could not auto-install serena-agent via uv (you can run `uv tool install --python 3.12 serena-agent` manually).');
  }

  // 6. Generate Cross-Platform .kilo/kilo.jsonc
  const archModel = hasAnyKey ? 'agency-router/agency-architect' : 'kilo/auto-free';
  const codeModel = hasAnyKey ? 'agency-router/agency-coder' : 'kilo/auto-free';
  const fastModel = hasAnyKey ? 'agency-router/agency-fast' : 'kilo/auto-free';

  const kiloConfig = {
    $schema: 'https://kilo.ai',
    ...(hasAnyKey ? {
      provider: {
        'agency-router': {
          npm: '@ai-sdk/openai-compatible',
          name: 'Zero-Cost Agency Router',
          options: { baseURL: 'http://localhost:4000/v1', apiKey: 'sk-local-agency' },
          models: {
            'agency-architect': { name: 'Architect Pool (1M Context + Deep Reasoning)' },
            'agency-coder': { name: 'Senior Coder Pool (Auto-Failover)' },
            'agency-fast': { name: 'Fast QA Pool (High-Speed Subagent)' }
          }
        }
      }
    } : {}),
    model: 'kilo/auto-free',
    small_model: fastModel,
    agent: {
      plan: { model: archModel, temperature: 0.2 },
      code: { model: codeModel, temperature: 0.2 },
      debug: { model: archModel, temperature: 0.1 },
      frontend: {
        description: 'UI/UX & shadcn/Tailwind Component Specialist',
        mode: 'primary',
        color: '#3B82F6',
        model: codeModel,
        prompt: 'You are a senior frontend engineer. Use the shadcn MCP and frontend-design skill to build clean, responsive UI components.'
      },
      'qa-tester': {
        description: 'Writes and executes automated tests',
        mode: 'subagent',
        color: '#10B981',
        model: fastModel,
        prompt: 'You are a QA automation engineer. Write thorough tests and verify zero type or runtime errors.'
      }
    },
    mcp: {
      context7: { type: 'local', command: ['npx', '-y', '@upstash/context7-mcp@latest'], enabled: true },
      serena: { type: 'local', command: [serenaBin, 'start-mcp-server', '--context', 'ide-assistant', '--enable-web-dashboard', 'false'], enabled: true },
      'chrome-devtools': { type: 'local', command: ['npx', '-y', 'chrome-devtools-mcp@latest'], enabled: true },
shadcn: { type: 'local', command: ['npx', '-y', 'shadcn@latest', 'mcp'], enabled: true },
playwright: { type: 'local', command: ['npx', '-y', '@playwright/mcp@latest'], enabled: enablePlaywright },
github: {
type: 'local',
command: ['npx', '-y', '@modelcontextprotocol/server-github'],
environment: { GITHUB_PERSONAL_ACCESS_TOKEN: '{env:GITHUB_TOKEN}' },
enabled: enableGithub
},
supabase: {
type: 'local',
command: ['npx', '-y', '@supabase/mcp-server-supabase@latest', '--access-token', '{env:SUPABASE_ACCESS_TOKEN}'],
enabled: enableSupabase
},
stripe: {
type: 'local',
command: ['npx', '-y', '@stripe/mcp', '--tools=all', '--api-key={env:STRIPE_SECRET_KEY}'],
enabled: enableStripe
},
cloudflare: {
type: 'local',
command: ['npx', '-y', '@cloudflare/mcp-server-cloudflare'],
environment: { CLOUDFLARE_API_TOKEN: '{env:CLOUDFLARE_API_TOKEN}', CLOUDFLARE_ACCOUNT_ID: '{env:CLOUDFLARE_ACCOUNT_ID}' },
enabled: enableCloudflare
},
vercel: { type: 'remote', url: 'vercel.com', enabled: enableVercel }
}
};
fs.writeFileSync('.kilo/kilo.jsonc', JSON.stringify(kiloConfig, null, 2));
console.log('âœ… Generated portable .kilo/kilo.jsonc with all 10 SaaS MCP servers.');
  // 7. Create Cross-Platform Start Scripts (.ps1 + .sh)
  const ps1Lines = [
    '$env:Path = "$env:LOCALAPPDATA\\Microsoft\\WinGet\\Links;$env:USERPROFILE\\.local\\bin;$env:Path"',
    'Get-Content "$PSScriptRoot\\..\\.env" | ForEach-Object {',
    '    if (#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');
const os = require('os');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, (ans) => res(ans.trim())));

const isWin = process.platform === 'win32';
const homeDir = os.homedir();

async function main() {
  console.log('\nðŸš€ Welcome to ZERO-COST-AGENCY Setup Wizard');
  console.log('==========================================');
  console.log('Press ENTER to skip any API key or optional MCP.\n');

  // 1. Collect Free / Pro API Keys
  const keys = {
    NVIDIA_API_KEY: await ask('1. NVIDIA NIM API Key (Free at ://nvidia.com): '),
    GROQ_API_KEY: await ask('2. Groq API Key (Free at ://groq.com): '),
    OPENROUTER_API_KEY: await ask('3. OpenRouter API Key (Free at openrouter.ai): '),
    GEMINI_API_KEY: await ask('4. Google Gemini Free Key (Optional, ://google.com): '),
    CEREBRAS_API_KEY: await ask('5. Cerebras API Key (Optional 1M tok/day, cloud.cerebras.ai): ')
  };

  // 2. Ask Which Optional SaaS MCPs to Enable
  console.log('\nðŸ”Œ Optional SaaS MCP Servers (Core: Serena, Context7, Chrome DevTools & shadcn are ON by default)');
  const enableGithub = (await ask('Enable GitHub Official MCP? (y/N): ')).toLowerCase() === 'y';
  const GITHUB_TOKEN = enableGithub ? await ask('   -> Enter GITHUB_TOKEN (ghp_...): ') : '';

  const enableSupabase = (await ask('Enable Supabase / Postgres MCP? (y/N): ')).toLowerCase() === 'y';
  const SUPABASE_ACCESS_TOKEN = enableSupabase ? await ask('   -> Enter SUPABASE_ACCESS_TOKEN: ') : '';

  const enableStripe = (await ask('Enable Stripe MCP? (y/N): ')).toLowerCase() === 'y';
  const STRIPE_SECRET_KEY = enableStripe ? await ask('   -> Enter STRIPE_SECRET_KEY (sk_test_...): ') : '';

  const enableCloudflare = (await ask('Enable Cloudflare MCP? (y/N): ')).toLowerCase() === 'y';
  const CLOUDFLARE_API_TOKEN = enableCloudflare ? await ask('   -> Enter CLOUDFLARE_API_TOKEN: ') : '';
  const CLOUDFLARE_ACCOUNT_ID = enableCloudflare ? await ask('   -> Enter CLOUDFLARE_ACCOUNT_ID: ') : '';

  const enableVercel = (await ask('Enable Vercel MCP? (y/N): ')).toLowerCase() === 'y';
  const enablePlaywright = (await ask('Enable Playwright E2E MCP right now? (y/N): ')).toLowerCase() === 'y';

  // 3. Write .env File
  const envLines = [
    ...Object.entries(keys).filter(([, v]) => v).map(([k, v]) => `${k}="${v}"`),
    GITHUB_TOKEN ? `GITHUB_TOKEN="${GITHUB_TOKEN}"` : '',
    SUPABASE_ACCESS_TOKEN ? `SUPABASE_ACCESS_TOKEN="${SUPABASE_ACCESS_TOKEN}"` : '',
    STRIPE_SECRET_KEY ? `STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY}"` : '',
    CLOUDFLARE_API_TOKEN ? `CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN}"` : '',
    CLOUDFLARE_ACCOUNT_ID ? `CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID}"` : ''
  ].filter(Boolean);

  fs.writeFileSync('.env', envLines.join('\n') + '\n');
  console.log('\nâœ… Saved .env safely (ignored by Git).');

  // 4. Dynamically Build .kilo/litellm.yaml Based on Entered Keys
  fs.mkdirSync('.kilo', { recursive: true });
  const architectModels = [];
  const coderModels = [];
  const fastModels = [];

  if (keys.NVIDIA_API_KEY) {
    architectModels.push(
      `  - model_name: agency-architect\n    litellm_params:\n      model: openai/nvidia/nemotron-3-ultra-550b-a55b\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`,
      `  - model_name: agency-architect\n    litellm_params:\n      model: openai/deepseek-ai/deepseek-r1-0528\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`
    );
    coderModels.push(
      `  - model_name: agency-coder\n    litellm_params:\n      model: openai/qwen/qwen3-coder-480b-a35b-instruct\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`,
      `  - model_name: agency-coder\n    litellm_params:\n      model: openai/deepseek-ai/deepseek-v3.2\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`,
      `  - model_name: agency-coder\n    litellm_params:\n      model: openai/moonshotai/kimi-k2-instruct\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY`
    );
  }
  if (keys.OPENROUTER_API_KEY) {
    architectModels.push(`  - model_name: agency-architect\n    litellm_params:\n      model: openrouter/nvidia/nemotron-3-ultra-550b-a55b:free\n      api_key: os.environ/OPENROUTER_API_KEY`);
    coderModels.push(
      `  - model_name: agency-coder\n    litellm_params:\n      model: openrouter/qwen/qwen3-coder:free\n      api_key: os.environ/OPENROUTER_API_KEY`,
      `  - model_name: agency-coder\n    litellm_params:\n      model: openrouter/openrouter/free\n      api_key: os.environ/OPENROUTER_API_KEY`
    );
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: openrouter/openrouter/free\n      api_key: os.environ/OPENROUTER_API_KEY`);
  }
  if (keys.GEMINI_API_KEY) {
    architectModels.push(`  - model_name: agency-architect\n    litellm_params:\n      model: gemini/gemini-2.5-flash\n      api_key: os.environ/GEMINI_API_KEY`);
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: gemini/gemini-2.5-flash\n      api_key: os.environ/GEMINI_API_KEY`);
  }
  if (keys.GROQ_API_KEY) {
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: groq/openai/gpt-oss-120b\n      api_key: os.environ/GROQ_API_KEY`);
  }
  if (keys.CEREBRAS_API_KEY) {
    fastModels.push(`  - model_name: agency-fast\n    litellm_params:\n      model: cerebras/qwen-3-235b-a22b-instruct-2507\n      api_key: os.environ/CEREBRAS_API_KEY`);
  }

  const hasAnyKey = architectModels.length + coderModels.length + fastModels.length > 0;

  if (hasAnyKey) {
    // Ensure every pool has at least one model so LiteLLM never fails to start
    const allPool = [...coderModels, ...architectModels, ...fastModels];
    if (!architectModels.length) architectModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-architect'));
    if (!coderModels.length) coderModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-coder'));
    if (!fastModels.length) fastModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-fast'));

    const yaml = `model_list:\n${[...architectModels, ...coderModels, ...fastModels].join('\n')}\n\nrouter_settings:\n  routing_strategy: simple-shuffle\n  num_retries: 3\n  timeout: 60\n  allowed_fails: 1\n  cooldown_time: 60\n  fallbacks:\n    - {"agency-architect": ["agency-coder", "agency-fast"]}\n    - {"agency-coder": ["agency-architect", "agency-fast"]}\n    - {"agency-fast": ["agency-coder"]}\n\ngeneral_settings:\n  port: 4000\n`;
    fs.writeFileSync('.kilo/litellm.yaml', yaml);
    console.log('âœ… Built custom .kilo/litellm.yaml for your active API keys.');
  }

  // 5. Install Serena LSP Agent via uv & Resolve Exact Cross-Platform Binary Path
  console.log('\nðŸ” Configuring Serena LSP & MCP Servers...');
  let serenaBin = isWin ? path.join(homeDir, '.local', 'bin', 'serena.exe') : path.join(homeDir, '.local', 'bin', 'serena');
  try {
    const uvCmd = isWin && fs.existsSync(path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'uv.exe'))
      ? `"${path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links', 'uv.exe')}"`
      : 'uv';
    execSync(`${uvCmd} tool install --python 3.12 serena-agent`, { stdio: 'inherit' });
  } catch (e) {
    console.log('âš ï¸ Could not auto-install serena-agent via uv (you can run `uv tool install --python 3.12 serena-agent` manually).');
  }

  // 6. Generate Cross-Platform .kilo/kilo.jsonc
  const archModel = hasAnyKey ? 'agency-router/agency-architect' : 'kilo/auto-free';
  const codeModel = hasAnyKey ? 'agency-router/agency-coder' : 'kilo/auto-free';
  const fastModel = hasAnyKey ? 'agency-router/agency-fast' : 'kilo/auto-free';

  const kiloConfig = {
    $schema: 'https://kilo.ai',
    ...(hasAnyKey ? {
      provider: {
        'agency-router': {
          npm: '@ai-sdk/openai-compatible',
          name: 'Zero-Cost Agency Router',
          options: { baseURL: 'http://localhost:4000/v1', apiKey: 'sk-local-agency' },
          models: {
            'agency-architect': { name: 'Architect Pool (1M Context + Deep Reasoning)' },
            'agency-coder': { name: 'Senior Coder Pool (Auto-Failover)' },
            'agency-fast': { name: 'Fast QA Pool (High-Speed Subagent)' }
          }
        }
      }
    } : {}),
    model: 'kilo/auto-free',
    small_model: fastModel,
    agent: {
      plan: { model: archModel, temperature: 0.2 },
      code: { model: codeModel, temperature: 0.2 },
      debug: { model: archModel, temperature: 0.1 },
      frontend: {
        description: 'UI/UX & shadcn/Tailwind Component Specialist',
        mode: 'primary',
        color: '#3B82F6',
        model: codeModel,
        prompt: 'You are a senior frontend engineer. Use the shadcn MCP and frontend-design skill to build clean, responsive UI components.'
      },
      'qa-tester': {
        description: 'Writes and executes automated tests',
        mode: 'subagent',
        color: '#10B981',
        model: fastModel,
        prompt: 'You are a QA automation engineer. Write thorough tests and verify zero type or runtime errors.'
      }
    },
    mcp: {
      context7: { type: 'local', command: ['npx', '-y', '@upstash/context7-mcp@latest'], enabled: true },
      serena: { type: 'local', command: [serenaBin, 'start-mcp-server', '--context', 'ide-assistant', '--enable-web-dashboard', 'false'], enabled: true },
      'chrome-devtools': { type: 'local', command: ['npx', '-y', 'chrome-devtools-mcp@latest'], enabled: true },
shadcn: { type: 'local', command: ['npx', '-y', 'shadcn@latest', 'mcp'], enabled: true },
playwright: { type: 'local', command: ['npx', '-y', '@playwright/mcp@latest'], enabled: enablePlaywright },
github: {
type: 'local',
command: ['npx', '-y', '@modelcontextprotocol/server-github'],
environment: { GITHUB_PERSONAL_ACCESS_TOKEN: '{env:GITHUB_TOKEN}' },
enabled: enableGithub
},
supabase: {
type: 'local',
command: ['npx', '-y', '@supabase/mcp-server-supabase@latest', '--access-token', '{env:SUPABASE_ACCESS_TOKEN}'],
enabled: enableSupabase
},
stripe: {
type: 'local',
command: ['npx', '-y', '@stripe/mcp', '--tools=all', '--api-key={env:STRIPE_SECRET_KEY}'],
enabled: enableStripe
},
cloudflare: {
type: 'local',
command: ['npx', '-y', '@cloudflare/mcp-server-cloudflare'],
environment: { CLOUDFLARE_API_TOKEN: '{env:CLOUDFLARE_API_TOKEN}', CLOUDFLARE_ACCOUNT_ID: '{env:CLOUDFLARE_ACCOUNT_ID}' },
enabled: enableCloudflare
},
vercel: { type: 'remote', url: 'vercel.com', enabled: enableVercel }
}
};
fs.writeFileSync('.kilo/kilo.jsonc', JSON.stringify(kiloConfig, null, 2));
console.log('âœ… Generated portable .kilo/kilo.jsonc with all 10 SaaS MCP servers.');
// 7. Create Cross-Platform Start Scripts (.ps1 + .sh)
fs.writeFileSync('.kilo/start-router.ps1',
$env:Path = "$env:LOCALAPPDATA\\Microsoft\\WinGet\\Links;$env:USERPROFILE\\.local\\bin;$env:Path"\n +
Get-Content "$PSScriptRoot\\..\\.env" | ForEach-Object {\n +
    if ($_ -match '^([^#=]+)=(.*)$') { [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim().Trim('"'), 'Process') }\n +
}\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$PSScriptRoot\\litellm.yaml" --port 4000\n
);
fs.writeFileSync('.kilo/start-router.sh',
#!/usr/bin/env bash\nset -a; [ -f "$(dirname "$0")/../.env" ] && source "$(dirname "$0")/../.env"; set +a\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$(dirname "$0")/litellm.yaml" --port 4000\n
);
// 8. Optional Fresh Git Init for New Projects
const freshGit = (await ask('\nInitialize a fresh Git repository for this project? (y/N): ')).toLowerCase() === 'y';
if (freshGit) {
fs.rmSync('.git', { recursive: true, force: true });
execSync('git init && git branch -M main', { stdio: 'inherit' });
console.log('âœ… Initialized clean Git repository on branch main.');
}
console.log('\nðŸŽ‰ Setup Complete! Open VS Code (code .) and start building in Kilo Code!\n');
rl.close();
}
main(); -match ''^([^#=]+)=(.*) Optional Fresh Git Init for New Projects
const freshGit = (await ask('\nInitialize a fresh Git repository for this project? (y/N): ')).toLowerCase() === 'y';
if (freshGit) {
fs.rmSync('.git', { recursive: true, force: true });
execSync('git init && git branch -M main', { stdio: 'inherit' });
console.log('âœ… Initialized clean Git repository on branch main.');
}
console.log('\nðŸŽ‰ Setup Complete! Open VS Code (code .) and start building in Kilo Code!\n');
rl.close();
}
main();') { [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim().Trim(''"''), ''Process'') }',
    '}',
    'uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$PSScriptRoot\\litellm.yaml" --port 4000'
  ];
  fs.writeFileSync('.kilo/start-router.ps1', ps1Lines.join('\n') + '\n');

  const shLines = [
    '#!/usr/bin/env bash',
    'set -a; [ -f "$(dirname "// 7. Create Cross-Platform Start Scripts (.ps1 + .sh)
fs.writeFileSync('.kilo/start-router.ps1',
$env:Path = "$env:LOCALAPPDATA\\Microsoft\\WinGet\\Links;$env:USERPROFILE\\.local\\bin;$env:Path"\n +
Get-Content "$PSScriptRoot\\..\\.env" | ForEach-Object {\n +
    if ($_ -match '^([^#=]+)=(.*)$') { [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim().Trim('"'), 'Process') }\n +
}\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$PSScriptRoot\\litellm.yaml" --port 4000\n
);
fs.writeFileSync('.kilo/start-router.sh',
#!/usr/bin/env bash\nset -a; [ -f "$(dirname "$0")/../.env" ] && source "$(dirname "$0")/../.env"; set +a\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$(dirname "$0")/litellm.yaml" --port 4000\n
);
// 8.")/../.env" ] && source "$(dirname "// 7. Create Cross-Platform Start Scripts (.ps1 + .sh)
fs.writeFileSync('.kilo/start-router.ps1',
$env:Path = "$env:LOCALAPPDATA\\Microsoft\\WinGet\\Links;$env:USERPROFILE\\.local\\bin;$env:Path"\n +
Get-Content "$PSScriptRoot\\..\\.env" | ForEach-Object {\n +
    if ($_ -match '^([^#=]+)=(.*)$') { [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim().Trim('"'), 'Process') }\n +
}\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$PSScriptRoot\\litellm.yaml" --port 4000\n
);
fs.writeFileSync('.kilo/start-router.sh',
#!/usr/bin/env bash\nset -a; [ -f "$(dirname "$0")/../.env" ] && source "$(dirname "$0")/../.env"; set +a\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$(dirname "$0")/litellm.yaml" --port 4000\n
);
// 8.")/../.env"; set +a',
    'uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$(dirname "// 7. Create Cross-Platform Start Scripts (.ps1 + .sh)
fs.writeFileSync('.kilo/start-router.ps1',
$env:Path = "$env:LOCALAPPDATA\\Microsoft\\WinGet\\Links;$env:USERPROFILE\\.local\\bin;$env:Path"\n +
Get-Content "$PSScriptRoot\\..\\.env" | ForEach-Object {\n +
    if ($_ -match '^([^#=]+)=(.*)$') { [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim().Trim('"'), 'Process') }\n +
}\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$PSScriptRoot\\litellm.yaml" --port 4000\n
);
fs.writeFileSync('.kilo/start-router.sh',
#!/usr/bin/env bash\nset -a; [ -f "$(dirname "$0")/../.env" ] && source "$(dirname "$0")/../.env"; set +a\n +
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$(dirname "$0")/litellm.yaml" --port 4000\n
);
// 8.")/litellm.yaml" --port 4000'
  ];
  fs.writeFileSync('.kilo/start-router.sh', shLines.join('\n') + '\n');

  // 8. Optional Fresh Git Init for New Projects
const freshGit = (await ask('\nInitialize a fresh Git repository for this project? (y/N): ')).toLowerCase() === 'y';
if (freshGit) {
fs.rmSync('.git', { recursive: true, force: true });
execSync('git init && git branch -M main', { stdio: 'inherit' });
console.log('âœ… Initialized clean Git repository on branch main.');
}
console.log('\nðŸŽ‰ Setup Complete! Open VS Code (code .) and start building in Kilo Code!\n');
rl.close();
}
main();
