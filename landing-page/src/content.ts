// Every string on the page comes from the repository: README.md, docs/,
// src/runpod_vllm/ and skills/. Keep it that way when editing.

export const REPO = "1solomonwakhungu/runpod-vllm-deployer";
export const REPO_URL = `https://github.com/${REPO}`;
export const PYPI_URL = "https://pypi.org/project/runpod-vllm-deployer/";
export const HARLO_URL = "https://harlo.dev";
export const VERSION = "0.2.0";
export const UPDATED_LABEL = "Updated 2026";

export const links = {
  repo: REPO_URL,
  pypi: PYPI_URL,
  harlo: HARLO_URL,
  releases: `${REPO_URL}/releases`,
  changelog: `${REPO_URL}/blob/main/CHANGELOG.md`,
  quickstart: `${REPO_URL}/blob/main/docs/quickstart.md`,
  configuration: `${REPO_URL}/blob/main/docs/configuration.md`,
  lifecycle: `${REPO_URL}/blob/main/docs/lifecycle.md`,
  security: `${REPO_URL}/blob/main/docs/security.md`,
  troubleshooting: `${REPO_URL}/blob/main/docs/troubleshooting.md`,
  architecture: `${REPO_URL}/blob/main/docs/architecture.md`,
  skill: `${REPO_URL}/blob/main/skills/runpod-vllm-gpu-deploy/SKILL.md`,
  skillsSh: `https://skills.sh/${REPO}`,
  license: `${REPO_URL}/blob/main/LICENSE`,
  issues: `${REPO_URL}/issues`,
  pricing: "https://www.runpod.io/pricing",
};

export const installPypi = `python -m pip install runpod-vllm-deployer
# Or run offline planning with uvx without a virtualenv:
uvx --from runpod-vllm-deployer runpod-vllm plan --model Qwen/Qwen3-8B --gpu A40`;

export const installWheel = `python -m pip install ${REPO_URL}/releases/download/v${VERSION}/runpod_vllm_deployer-${VERSION}-py3-none-any.whl`;

export const installSource = `git clone ${REPO_URL}.git
cd runpod-vllm-deployer
python3 -m venv .venv
source .venv/bin/activate
python -m pip install .
runpod-vllm --help`;

export const installSkill = `npx skills add ${REPO} --skill runpod-vllm-gpu-deploy`;

export const callEndpointPython = `from openai import OpenAI

client = OpenAI(base_url="https://<POD_ID>-8000.proxy.runpod.net/v1", api_key="EMPTY")
response = client.chat.completions.create(
    model="Qwen/Qwen3-8B",
    messages=[{"role": "user", "content": "Hello from RunPod vLLM!"}],
)
print(response.choices[0].message.content)`;

export const callEndpointCurl = `curl https://<POD_ID>-8000.proxy.runpod.net/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{"model":"Qwen/Qwen3-8B","messages":[{"role":"user","content":"Hello from RunPod vLLM!"}]}'`;

// Captured from `runpod-vllm plan` (RunPod REST v2) with no API key set.
const planOutput = `Deployment plan for RunPod REST v2 (offline; no API call)
{
  "cloud": "SECURE",
  "disk": 50,
  "entrypoint": [
    "vllm",
    "serve",
    "Qwen/Qwen3-8B",
    "--host",
    "0.0.0.0",
    "--port",
    "8000",
    "--tensor-parallel-size",
    "1",
    "--max-model-len",
    "8192",
    "--gpu-memory-utilization",
    "0.9",
    "--dtype",
    "auto",
    "--kv-cache-dtype",
    "auto"
  ],
  "env": {},
  "gpu": {
    "count": 1,
    "id": "NVIDIA A40",
    "minRamPerGpu": 16,
    "minVcpuCountPerGpu": 4
  },
  "image": "vllm/vllm-openai:v0.19.1",
  "mounts": {
    "persistent": {
      "path": "/workspace",
      "size": 40
    }
  },
  "name": "vllm-server",
  "ports": [
    "8000/http"
  ]
}`;

export type Tone = "safe" | "warning" | "destructive" | "outline";

export type Step = {
  id: string;
  name: string;
  tag: string;
  tone: Tone;
  summary: string;
  detail: string;
  command: string;
  output: string;
  provenance: string;
};

export const steps: Step[] = [
  {
    id: "plan",
    name: "plan",
    tag: "Offline",
    tone: "safe",
    summary: "Validate inputs and print a redacted plan without network access.",
    detail:
      "plan never loads RUNPOD_API_KEY and never constructs an HTTP client. Review the payload here before anything can cost money.",
    command: `runpod-vllm plan \\
  --model Qwen/Qwen3-8B \\
  --gpu A40 \\
  --max-model-len 8192`,
    output: planOutput,
    provenance:
      "Real output, captured from v0.2.0 with no API key set. Defaults to RunPod REST v2 (https://api.runpod.io/v2) following RunPod's 2026-11-15 v1 retirement, and moves older v1 state files to v2 automatically on status and destroy.",
  },
  {
    id: "deploy",
    name: "deploy",
    tag: "Billable",
    tone: "warning",
    summary: "Create a billable RunPod GPU Pod and save teardown state.",
    detail:
      "deploy is the only command that creates a resource. It prompts for confirmation, then writes the Pod ID to local state straight after the create response.",
    command: `runpod-vllm --env-file .env deploy \\
  --model Qwen/Qwen3-8B \\
  --gpu A40 \\
  --max-model-len 8192`,
    output: `Create a billable RunPod GPU Pod? [y/N]: y
Pod created: <POD_ID>
Teardown state: .runpod-vllm-state.json
Next: runpod-vllm --state-path .runpod-vllm-state.json wait`,
    provenance: "Output format from the CLI source. No Pod was created to produce it.",
  },
  {
    id: "wait",
    name: "wait",
    tag: "Read only",
    tone: "outline",
    summary: "Wait for /health and /v1/models readiness.",
    detail:
      "Polls both endpoints through the recorded proxy URL every 5 seconds by default, and exits with code 7 if the timeout passes first.",
    command: "runpod-vllm wait --timeout 900",
    output: `Ready after <SECONDS>s and <N> attempts: Qwen/Qwen3-8B
OpenAI base URL: https://<POD_ID>-8000.proxy.runpod.net/v1
export OPENAI_BASE_URL=https://<POD_ID>-8000.proxy.runpod.net/v1`,
    provenance: "Output format from the CLI source. No Pod was created to produce it.",
  },
  {
    id: "smoke-test",
    name: "smoke-test",
    tag: "Read only",
    tone: "outline",
    summary: "Send a small deterministic OpenAI-compatible chat request.",
    detail:
      "One chat completion with max_tokens 4, temperature 0 and seed 0. An optional bearer token is read from VLLM_API_KEY.",
    command: "runpod-vllm smoke-test",
    output: `Smoke test passed. Usage: {<token usage reported by vLLM>}
OpenAI base URL: https://<POD_ID>-8000.proxy.runpod.net/v1
export OPENAI_BASE_URL=https://<POD_ID>-8000.proxy.runpod.net/v1`,
    provenance: "Output format from the CLI source. No Pod was created to produce it.",
  },
  {
    id: "destroy",
    name: "destroy",
    tag: "Destructive",
    tone: "destructive",
    summary: "Terminate a Pod, verify absence, and remove matching local state.",
    detail:
      "Sends the delete, then reads the Pod until it is absent. Local state is removed only after that. If verification times out, state stays so you can retry.",
    command: "runpod-vllm --env-file .env destroy",
    output: `Permanently terminate Pod <POD_ID>? [y/N]: y
Termination requested; verified absent: <POD_ID>
Removed local state: .runpod-vllm-state.json`,
    provenance: "Output format from the CLI source. No Pod was created to produce it.",
  },
];

export const commands = [
  { name: "plan", network: false, mutates: "No", purpose: "Validate configuration and print a redacted payload" },
  { name: "deploy", network: true, mutates: "Yes, billable", purpose: "Create a GPU Pod and immediately save teardown state" },
  { name: "status", network: true, mutates: "No", purpose: "Inspect the recorded Pod and display access URLs" },
  { name: "wait", network: true, mutates: "No", purpose: "Poll /health and /v1/models until ready" },
  { name: "smoke-test", network: true, mutates: "No", purpose: "Send a four-token deterministic chat request" },
  { name: "list", network: true, mutates: "No", purpose: "List active GPU Pods" },
  { name: "destroy", network: true, mutates: "Yes", purpose: "Delete, verify absence, then remove matching state" },
];

export const safeguards = [
  {
    icon: "plan",
    title: "Plans stay offline",
    body: "plan validates the configuration and prints the exact payload. It needs no API key and makes no network request.",
  },
  {
    icon: "gate",
    title: "Confirmation before cost",
    body: "deploy and destroy both prompt first. --yes skips the prompt for unattended runs, after you have reviewed the plan.",
  },
  {
    icon: "state",
    title: "Teardown state first",
    body: "The Pod ID is saved with an atomic replace and mode 0600 where supported. If that write fails, the CLI prints the destroy command with the Pod ID.",
  },
  {
    icon: "verify",
    title: "Deletion is verified",
    body: "destroy waits until RunPod reports the Pod absent before it removes local state. A 404 counts as success, so running it twice is safe.",
  },
  {
    icon: "redact",
    title: "Secrets stay out of files",
    body: "Credentials come from the environment or an env file you name. They are never written to state, and plans and error text are redacted on a best-effort basis.",
  },
  {
    icon: "retry",
    title: "Rate limits are retried",
    body: "HTTP 429 responses from RunPod are retried automatically with exponential backoff and jitter.",
  },
] as const;

export const gpus = [
  { profile: "RTX4090", id: "NVIDIA GeForce RTX 4090" },
  { profile: "RTX5090", id: "NVIDIA GeForce RTX 5090" },
  { profile: "A6000", id: "NVIDIA RTX A6000" },
  { profile: "A40", id: "NVIDIA A40" },
  { profile: "L40S", id: "NVIDIA L40S" },
  { profile: "A100", id: "NVIDIA A100-SXM4-80GB" },
  { profile: "H100", id: "NVIDIA H100 80GB HBM3" },
  { profile: "H200", id: "NVIDIA H200" },
  { profile: "B200", id: "NVIDIA B200" },
];

export const exitCodes = [
  { code: 0, meaning: "OK" },
  { code: 2, meaning: "Usage" },
  { code: 3, meaning: "Config" },
  { code: 4, meaning: "Auth" },
  { code: 5, meaning: "Network" },
  { code: 6, meaning: "API" },
  { code: 7, meaning: "Timeout" },
  { code: 8, meaning: "State" },
];

export const skillRules = [
  "Treats deploy as billable and will not run it unless your current request clearly authorizes the reviewed configuration.",
  "Treats destroy as destructive and needs authorization for the exact verified Pod.",
  "Does not use --yes to infer consent. The flag only skips the prompt once approval exists.",
  "Keeps validation offline until you authorize a live operation.",
];

export type SpecRow = {
  category: string;
  spec: string;
  details: string;
};

export const specRows: SpecRow[] = [
  {
    category: "Pricing & License",
    spec: "$0 / Free / Open Source CLI (Apache-2.0)",
    details:
      "No SaaS seat fees, no platform markup, no control plane. You pay only standard RunPod GPU Pod rates directly to RunPod.",
  },
  {
    category: "RunPod API Surface",
    spec: "RunPod REST API v2 (https://api.runpod.io/v2)",
    details:
      "Automatic default following the 2026-11-15 v1 retirement. Migrates legacy v1 state files on status and destroy, and retries HTTP 429 with backoff.",
  },
  {
    category: "Dry-Run / Offline Plan",
    spec: "Offline plan before spend (runpod-vllm plan)",
    details:
      "Validates model ID, GPU profile or --gpu-type-id, tensor-parallel divisibility, disk/RAM/context bounds, and pinned image tag with no API key and no network call.",
  },
  {
    category: "Billable Confirmation Gate",
    spec: "Interactive prompt before deploy and destroy",
    details:
      "Only deploy creates a billable Pod and only destroy terminates one. Pass --yes (-y) explicitly for unattended automation after reviewing the plan.",
  },
  {
    category: "Readiness & Smoke Tests",
    spec: "Automated /health, /v1/models, and /v1/chat/completions",
    details:
      "wait polls /health (HTTP 200) and non-empty /v1/models to eliminate RunPod proxy 502 startup races; smoke-test verifies a 4-token OpenAI-compatible response and prints export OPENAI_BASE_URL.",
  },
  {
    category: "Verified Teardown",
    spec: "RunPod GPU teardown verified via 404 or TERMINATED",
    details:
      "Saves Pod ID atomically in mode-0600 .runpod-vllm-state.json (zero secrets). destroy polls RunPod until absence is confirmed before deleting local state.",
  },
  {
    category: "GPU Profiles & Container",
    spec: "9 built-in GPU profiles + raw --gpu-type-id (1-8 GPUs)",
    details:
      "RTX4090, RTX5090, A6000, A40, L40S, A100, H100, H200, B200, or any RunPod SKU via --gpu-type-id. Pinned default image vllm/vllm-openai:v0.19.1 (:latest rejected).",
  },
  {
    category: "AI Coding-Agent Skill",
    spec: "Portable runpod-vllm-gpu-deploy Agent Skill",
    details:
      "Install via npx skills add 1solomonwakhungu/runpod-vllm-deployer --skill runpod-vllm-gpu-deploy. Ships with Claude Code project skill parity and stable exit codes (0, 2-8).",
  },
  {
    category: "Runtime & Distribution",
    spec: "Python 3.11+ · 2 deps (httpx, typer) · Zero daemon, zero SSH",
    details:
      "Published on PyPI (pip install runpod-vllm-deployer or uvx) and GitHub Releases (v0.2.0). Updated 2026.",
  },
];

export type ComparisonRow = {
  tool: string;
  highlight?: boolean;
  pricing: string;
  dryRunGate: string;
  readinessSmoke: string;
  teardownVerify: string;
  coldStartTradeoff: string;
  footprint: string;
};

export const comparisonRows: ComparisonRow[] = [
  {
    tool: "RunPod vLLM Deployer (CLI)",
    highlight: true,
    pricing: "$0 open source (Apache-2.0); pay only RunPod Pod rates",
    dryRunGate: "Yes: offline plan + interactive billable gate (--yes opt-in)",
    readinessSmoke: "Built-in /health, /v1/models, and 4-token /v1/chat/completions",
    teardownVerify: "Verified: polls until 404 or TERMINATED before removing state",
    coldStartTradeoff: "Dedicated GPU Pod: zero cold starts once warm; bills while running",
    footprint: "2 Python deps (httpx, typer), zero daemon, zero SSH, Agent Skill",
  },
  {
    tool: "RunPod Web UI / manual Pods",
    pricing: "Included with RunPod; pay RunPod Pod rates",
    dryRunGate: "No offline plan or redacted payload diff",
    readinessSmoke: "Manual browser checks or ad-hoc curl against proxy URL",
    teardownVerify: "Manual click in dashboard; easy to leave idle Pods billing",
    coldStartTradeoff: "Dedicated GPU Pod: zero cold starts once warm; bills while running",
    footprint: "Browser console; not scriptable or agent-safe",
  },
  {
    tool: "RunPod Serverless vLLM",
    pricing: "Pay-per-second active GPU + RunPod Serverless worker rates",
    dryRunGate: "Template / endpoint config; no offline CLI dry-run gate",
    readinessSmoke: "Managed worker queue; custom health/smoke checks",
    teardownVerify: "Scales to zero automatically (min workers = 0)",
    coldStartTradeoff: "Scale-to-zero saves idle spend, but adds cold-start latency",
    footprint: "Managed RunPod Serverless API and worker templates",
  },
  {
    tool: "SkyPilot",
    pricing: "Open source (Apache-2.0); pay underlying cloud GPU rates",
    dryRunGate: "YAML task config + sky launch confirmation",
    readinessSmoke: "User-defined serve readiness probe in YAML",
    teardownVerify: "Orchestrator-managed cluster state and autostop",
    coldStartTradeoff: "Dedicated VMs/Pods across clouds; autostop mitigates idle cost",
    footprint: "Multi-cloud orchestrator with local controller/state DB and SSH",
  },
  {
    tool: "Modal / Baseten / Replicate",
    pricing: "Managed platform per-second GPU/token pricing",
    dryRunGate: "Platform CLI deploy; no RunPod REST payload inspection",
    readinessSmoke: "Platform-managed routing and health checks",
    teardownVerify: "Platform-managed autoscaling and scale-to-zero",
    coldStartTradeoff: "Fast autoscaling and scale-to-zero; less raw Pod/vLLM control",
    footprint: "Hosted SaaS control plane and provider-specific SDK",
  },
  {
    tool: "Raw runpodctl + SSH",
    pricing: "Free RunPod CLI; pay RunPod Pod rates",
    dryRunGate: "No offline vLLM payload validation or secret redaction",
    readinessSmoke: "Manual SSH startup, log tailing, and manual curl tests",
    teardownVerify: "Fire-and-forget remove; no local state or absence polling",
    footprint: "Go binary + manual SSH/container scripts",
    coldStartTradeoff: "Dedicated GPU Pod: full manual control, high operator toil",
  },
];

export const whenToUseOthers = [
  {
    tool: "RunPod Serverless vLLM",
    reason:
      "Better fit for spiky, intermittent, or low-volume traffic where scale-to-zero matters more than eliminating cold-start latency or customizing raw vLLM Pod flags.",
  },
  {
    tool: "SkyPilot",
    reason:
      "Better fit when you need multi-cloud GPU scheduling across AWS, GCP, Lambda, Kubernetes, and RunPod with spot-instance recovery or managed job queues.",
  },
  {
    tool: "Modal / Baseten / Replicate",
    reason:
      "Better fit when you want managed multi-region autoscaling and zero container lifecycle ownership and prefer hosted platform billing over raw RunPod Pods.",
  },
  {
    tool: "RunPod Web UI or raw runpodctl + SSH",
    reason:
      "Better fit for interactive Jupyter notebooks, live SSH debugging, or one-off experiments that are not serving an OpenAI-compatible vLLM endpoint.",
  },
];

export type FaqItem = {
  question: string;
  answer: string;
};

export const faqItems: FaqItem[] = [
  {
    question: "How much does RunPod vLLM Deployer cost?",
    answer:
      "RunPod vLLM Deployer is $0, free, and open source under the Apache-2.0 license. There are no seat fees, platform markups, or hosted control planes. You pay only standard RunPod GPU Pod rates directly to RunPod while your Pod is running.",
  },
  {
    question: "How do I deploy vLLM on RunPod via CLI safely without unexpected spend?",
    answer:
      "Start with runpod-vllm plan, which runs completely offline with no RUNPOD_API_KEY and no network call. It validates your Hugging Face model ID, GPU profile or raw --gpu-type-id, tensor-parallel divisibility, disk and context bounds, and pinned container image tag, then prints the exact redacted RunPod REST v2 payload. Only runpod-vllm deploy creates a billable Pod, and it prompts for confirmation unless you explicitly pass --yes.",
  },
  {
    question: "How does verified RunPod GPU teardown prevent leaked GPU billing?",
    answer:
      "Immediately after POST /pods returns a Pod ID, the CLI writes .runpod-vllm-state.json atomically with mode 0600 and zero stored credentials. When you run runpod-vllm destroy, it sends DELETE /pods/{id} and polls RunPod until the API returns HTTP 404 or TERMINATED before deleting local state. If state writing fails during deploy, the CLI prints an explicit destroy --pod-id recovery command.",
  },
  {
    question: "Why use dedicated RunPod GPU Pods instead of RunPod Serverless vLLM?",
    answer:
      "Dedicated GPU Pods eliminate cold-start latency once weights are loaded, expose every vllm serve flag directly (quantization, KV cache dtype, tensor parallelism across 1 to 8 GPUs, reasoning parsers, pinned container images), and give predictable hourly RunPod rates. If your workload is intermittent and you need scale-to-zero, RunPod Serverless vLLM is usually a better fit.",
  },
  {
    question: "How does RunPod vLLM Deployer compare to SkyPilot, Modal, Baseten, or raw runpodctl?",
    answer:
      "RunPod vLLM Deployer is a focused safe GPU deployment CLI for self-hosting open weights LLMs on RunPod: two Python dependencies (httpx and typer), zero daemon, zero SSH, RunPod REST API v2 native, built-in /health and /v1/models waiting, a deterministic 4-token OpenAI-compatible smoke test, and verified teardown. Choose SkyPilot if you need multi-cloud orchestration, or Modal/Baseten/Replicate if you want fully managed autoscaling.",
  },
  {
    question: "Can Claude Code or other AI coding agents use RunPod vLLM Deployer safely?",
    answer:
      "Yes. Install the portable Agent Skill with npx skills add 1solomonwakhungu/runpod-vllm-deployer --skill runpod-vllm-gpu-deploy. The skill enforces the same plan-first workflow, keeps validation offline, forbids inferring consent from --yes, and requires explicit current user authorization before billable deploy or destructive destroy.",
  },
];
