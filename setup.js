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
  console.log('\nWelcome to ZERO-COST-AGENCY Universal Setup Wizard');
  console.log('====================================================');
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
  console.log('\nOptional SaaS MCP Servers (Core: Serena, Context7, Chrome DevTools & shadcn are ON by default)');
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
  console.log('\nSaved .env safely (ignored by Git).');

  // 4. Dynamically Build .kilo/litellm.yaml Based on Entered Keys
  fs.mkdirSync('.kilo', { recursive: true });
  const architectModels = [];
  const coderModels = [];
  const fastModels = [];

  if (keys.NVIDIA_API_KEY) {
    architectModels.push(
      '  - model_name: agency-architect\n    litellm_params:\n      model: openai/nvidia/nemotron-3-ultra-550b-a55b\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY',
      '  - model_name: agency-architect\n    litellm_params:\n      model: openai/deepseek-ai/deepseek-r1-0528\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY'
    );
    coderModels.push(
      '  - model_name: agency-coder\n    litellm_params:\n      model: openai/qwen/qwen3-coder-480b-a35b-instruct\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY',
      '  - model_name: agency-coder\n    litellm_params:\n      model: openai/deepseek-ai/deepseek-v3.2\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY',
      '  - model_name: agency-coder\n    litellm_params:\n      model: openai/moonshotai/kimi-k2-instruct\n      api_base: https://nvidia.com\n      api_key: os.environ/NVIDIA_API_KEY'
    );
  }
  if (keys.OPENROUTER_API_KEY) {
    architectModels.push('  - model_name: agency-architect\n    litellm_params:\n      model: openrouter/nvidia/nemotron-3-ultra-550b-a55b:free\n      api_key: os.environ/OPENROUTER_API_KEY');
    coderModels.push(
      '  - model_name: agency-coder\n    litellm_params:\n      model: openrouter/qwen/qwen3-coder:free\n      api_key: os.environ/OPENROUTER_API_KEY',
      '  - model_name: agency-coder\n    litellm_params:\n      model: openrouter/openrouter/free\n      api_key: os.environ/OPENROUTER_API_KEY'
    );
    fastModels.push('  - model_name: agency-fast\n    litellm_params:\n      model: openrouter/openrouter/free\n      api_key: os.environ/OPENROUTER_API_KEY');
  }
  if (keys.GEMINI_API_KEY) {
    architectModels.push('  - model_name: agency-architect\n    litellm_params:\n      model: gemini/gemini-2.5-flash\n      api_key: os.environ/GEMINI_API_KEY');
    fastModels.push('  - model_name: agency-fast\n    litellm_params:\n      model: gemini/gemini-2.5-flash\n      api_key: os.environ/GEMINI_API_KEY');
  }
  if (keys.GROQ_API_KEY) {
    fastModels.push('  - model_name: agency-fast\n    litellm_params:\n      model: groq/openai/gpt-oss-120b\n      api_key: os.environ/GROQ_API_KEY');
  }
  if (keys.CEREBRAS_API_KEY) {
    fastModels.push('  - model_name: agency-fast\n    litellm_params:\n      model: cerebras/qwen-3-235b-a22b-instruct-2507\n      api_key: os.environ/CEREBRAS_API_KEY');
  }

  const hasAnyKey = architectModels.length + coderModels.length + fastModels.length > 0;

  if (hasAnyKey) {
    const allPool = [...coderModels, ...architectModels, ...fastModels];
    if (!architectModels.length) architectModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-architect'));
    if (!coderModels.length) coderModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-coder'));
    if (!fastModels.length) fastModels.push(allPool[0].replace(/model_name: .+/, 'model_name: agency-fast'));

    const yaml = [
      'model_list:',
      ...architectModels,
      ...coderModels,
      ...fastModels,
      '',
      'router_settings:',
      '  routing_strategy: simple-shuffle',
      '  num_retries: 3',
      '  timeout: 60',
      '  allowed_fails: 1',
      '  cooldown_time: 60',
      '  fallbacks:',
      '    - {"agency-architect": ["agency-coder", "agency-fast"]}',
      '    - {"agency-coder": ["agency-architect", "agency-fast"]}',
      '    - {"agency-fast": ["agency-coder"]}',
      '',
      'general_settings:',
      '  port: 4000'
    ].join('\n') + '\n';

    fs.writeFileSync('.kilo/litellm.yaml', yaml);
    console.log('Built custom .kilo/litellm.yaml for your active API keys.');
  }
  // 5. Install Serena LSP Agent via uv & Resolve Exact Cross-Platform Binary Path
  console.log('\nConfiguring Serena LSP & MCP Servers...');
  const serenaBin = isWin ? path.join(homeDir, '.local', 'bin', 'serena.exe') : path.join(homeDir, '.local', 'bin', 'serena');
  try {
    const winUv = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'uv.exe');
    const uvCmd = isWin && fs.existsSync(winUv) ? `"${winUv}"` : 'uv';
    execSync(`${uvCmd} tool install --python 3.12 serena-agent`, { stdio: 'inherit' });
  } catch (e) {
    console.log('Could not auto-install serena-agent via uv (you can run `uv tool install --python 3.12 serena-agent` manually).');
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
      plan: { model: archModel, temperature: 0.2, permission: { edit: 'deny', bash: 'ask' } },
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
      'chrome-devtools': { type: 'local', command: ['npx', '-y', 'chrome-devtools-mcp@latest'], enabled: false },
      shadcn: { type: 'local', command: ['npx', '-y', 'shadcn@latest', 'mcp'], enabled: false },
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
      vercel: { type: 'remote', url: 'https://vercel.com', enabled: enableVercel }
    }
  };

  fs.writeFileSync('.kilo/kilo.jsonc', JSON.stringify(kiloConfig, null, 2) + '\n');
  console.log('Generated portable .kilo/kilo.jsonc with all 10 SaaS MCP servers.');

  // Mirror .kilo/skills to .agents/skills locally (gitignored) for Google Antigravity compatibility
  if (fs.existsSync(".kilo/skills")) {
    fs.cpSync(".kilo/skills", ".agents/skills", { recursive: true });
    console.log("Synced .kilo/skills -> .agents/skills for multi-IDE / Antigravity compatibility.");
  }


  // 7. Generate Cross-Platform Node Router Launcher (.kilo/start-router.js) & VS Code Task
  const routerRunner = [
    "const fs = require('fs');",
    "const path = require('path');",
    "const os = require('os');",
    "const { spawn } = require('child_process');",
    "const envFile = path.join(__dirname, '..', '.env');",
    "if (fs.existsSync(envFile)) {",
    "  for (const line of fs.readFileSync(envFile, 'utf8').split(/\\r?\\n/)) {",
    "    const idx = line.indexOf('=');",
    "    if (idx > 0 && !line.trim().startsWith('#')) {",
    "      const k = line.slice(0, idx).trim();",
    "      const v = line.slice(idx + 1).trim().replace(/^[\"']|[\"']$/g, '');",
    "      process.env[k] = v;",
    "    }",
    "  }",
    "}",
    "const winLinks = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links');",
    "const localBin = path.join(os.homedir(), '.local', 'bin');",
    "process.env.PATH = [winLinks, localBin, process.env.PATH].filter(Boolean).join(path.delimiter);",
    "const cfg = path.join(__dirname, 'litellm.yaml');",
    "const child = spawn('uvx', ['--python', '3.12', '--from', 'litellm[proxy]==1.80.11', '--with', 'python-dotenv', 'litellm', '--config', cfg, '--port', '4000'], { stdio: 'inherit', shell: true });",
    "child.on('exit', (code) => process.exit(code || 0));"
  ].join('\n') + '\n';

  fs.writeFileSync('.kilo/start-router.js', routerRunner);

  fs.mkdirSync('.vscode', { recursive: true });
  const vscodeTasks = {
    version: '2.0.0',
    tasks: [
      {
        label: 'Start Agency Failover Router',
        type: 'shell',
        command: 'node .kilo/start-router.js',
        isBackground: true,
        runOptions: { runOn: 'folderOpen' },
        presentation: { reveal: 'silent', panel: 'dedicated' }
      }
    ]
  };
  fs.writeFileSync('.vscode/tasks.json', JSON.stringify(vscodeTasks, null, 2) + '\n');
  console.log('Configured cross-platform .kilo/start-router.js and .vscode/tasks.json.');

  // 8. Optional Fresh Git Init for New Projects
  const freshGit = (await ask('\nInitialize a fresh Git repository for this project? (y/N): ')).toLowerCase() === 'y';
  if (freshGit) {
    fs.rmSync('.git', { recursive: true, force: true });
    execSync('git init && git branch -M main', { stdio: 'inherit' });
    console.log('Initialized clean Git repository on branch main.');
  }

  console.log('\nSetup Complete! Open VS Code (`code .`) and start building in Kilo Code!\n');
  rl.close();
}

async function checkModels() {
  console.log("\nChecking live model pools on http://localhost:4000 ...\n");
  const pools = ["agency-architect", "agency-coder", "agency-fast"];
  for (const model of pools) {
    try {
      const res = await fetch("http://localhost:4000/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer sk-local-agency" },
        body: JSON.stringify({ model, messages: [{ role: "user", content: "Reply OK" }], max_tokens: 5 })
      });
      const data = await res.json();
      if (res.ok && data.choices?.[0]) {
        console.log(`[PASS] ${model} -> routed to: ${data.model || "active"}`);
      } else {
        console.log(`[FAIL] ${model} -> ${data.error?.message || res.statusText}`);
      }
    } catch (err) {
      console.log(`[DOWN] ${model} -> Router not reachable on port 4000 (${err.message})`);
    }
  }
  process.exit(0);
}

if (process.argv.includes("--check")) {
  checkModels();
} else {
  main();
}
