// Checks that every setup file and the README's prices, limits and cost example
// still match Oathbreaker AI's live model list. Node.js 22 or later, no dependencies, no key:
//   node scripts/verify.mjs
// Exits 1 and names each difference when something has drifted.
import { readFileSync } from "node:fs";

const MAIN = "oathbreaker-glm-5.4";
const BACKGROUND = "oathbreaker-glm-5.3-flash";
const root = new URL("..", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const problems = [];
const fail = message => problems.push(message);

const response = await fetch("https://oathbreaker.ai/v1/models", { signal: AbortSignal.timeout(20_000) });
if (!response.ok) throw new Error(`GET /v1/models answered HTTP ${response.status}`);
const live = new Map((await response.json()).data.map(model => [model.id, model]));
const model = id => live.get(id) ?? (fail(`${id} is not in the live model list`), null);
const readme = read("README.md");
const block = name => readme.split(`<!-- ${name}:start -->`)[1]?.split(`<!-- ${name}:end -->`)[0] ?? (fail(`README: ${name} block not found`), "");
const number = text => Number(text.replace(/,/g, ""));
const readsImages = entry => entry.architecture?.input_modalities?.includes("image") ?? false;

// An OpenCode file's models: name -> { limit, input types }.
function checkOpenCode(file, baseURL, models, inputs) {
  if (baseURL !== "https://oathbreaker.ai/v1") fail(`${file}: wrong baseURL`);
  if (!models[MAIN]) fail(`${file}: ${MAIN} missing`);
  for (const [id, entry] of Object.entries(models)) {
    const current = model(id);
    if (!current) continue;
    if (entry.limit?.context !== current.context_length) fail(`${file}: ${id} context ${entry.limit?.context}, live ${current.context_length}`);
    if (entry.limit?.output !== current.max_output_tokens) fail(`${file}: ${id} output ${entry.limit?.output}, live ${current.max_output_tokens}`);
    if ((inputs(entry) ?? []).includes("image") !== readsImages(current)) fail(`${file}: ${id} image input differs from the live list`);
  }
}

const openCode1 = JSON.parse(read("configs/opencode/opencode.json")).provider.oathbreaker;
checkOpenCode("configs/opencode/opencode.json", openCode1.options.baseURL, openCode1.models, entry => entry.modalities?.input);
const openCode2 = JSON.parse(read("configs/opencode/opencode.v2.json")).providers.oathbreaker;
checkOpenCode("configs/opencode/opencode.v2.json", openCode2.settings.baseURL, openCode2.models, entry => entry.capabilities?.input);

// Codex: the few keys this file sets, one per line.
const codex = Object.fromEntries(read("configs/codex/config.toml").split("\n")
  .map(line => /^(\w+)\s*=\s*"?([^"]*)"?$/.exec(line.trim())).filter(Boolean).map(([, key, value]) => [key, value]));
if (codex.model !== MAIN) fail(`codex: model is ${codex.model}, expected ${MAIN}`);
if (codex.base_url !== "https://oathbreaker.ai/v1" || codex.env_key !== "OATHBREAKER_API_KEY" || codex.wire_api !== "responses") fail("codex: provider settings changed");

// The compaction setting Oathbreaker's own Claude Code guide gives today.
const guide = await fetch("https://oathbreaker.ai/connect.md", { signal: AbortSignal.timeout(20_000) });
if (!guide.ok) throw new Error(`GET /connect.md answered HTTP ${guide.status}`);
const compactWindow = /CLAUDE_CODE_AUTO_COMPACT_WINDOW=(\d+)/.exec(await guide.text())?.[1];
if (!compactWindow) fail("https://oathbreaker.ai/connect.md no longer gives CLAUDE_CODE_AUTO_COMPACT_WINDOW");

// Claude Code: GLM-5.4 does the main work, GLM-5.3 Flash the background (Haiku) jobs.
model(BACKGROUND);
for (const file of ["configs/claude-code/env.sh", "configs/claude-code/env.ps1"]) {
  const text = read(file);
  const set = name => new RegExp(`\\b${name}\\W+([a-z0-9.-]+)`).exec(text)?.[1];
  for (const name of ["ANTHROPIC_MODEL", "ANTHROPIC_DEFAULT_OPUS_MODEL", "ANTHROPIC_DEFAULT_SONNET_MODEL"]) {
    if (set(name) !== MAIN) fail(`${file}: ${name} is ${set(name)}, expected ${MAIN}`);
  }
  if (set("ANTHROPIC_DEFAULT_HAIKU_MODEL") !== BACKGROUND) fail(`${file}: the Haiku alias should be ${BACKGROUND}`);
  if (/ANTHROPIC_BASE_URL\W+https:\/\/oathbreaker\.ai\/v1/.test(text)) fail(`${file}: Claude Code's base URL must not end in /v1`);
  const compact = /CLAUDE_CODE_AUTO_COMPACT_WINDOW\W+(\d+)/.exec(text)?.[1];
  if (compactWindow && compact !== compactWindow) fail(`${file}: CLAUDE_CODE_AUTO_COMPACT_WINDOW ${compact}, live guide ${compactWindow}`);
}

// README price table, USD per million tokens.
const perMillion = value => Math.round(Number(value) * 1e6 * 1000) / 1000;
const rows = [...block("prices").matchAll(/\|\s*`(oathbreaker-[^`]+)`\s*\|\s*\$([\d.]+)\s*\|\s*\$([\d.]+)\s*\|\s*\$([\d.]+)\s*\|/g)];
if (!rows.some(([, id]) => id === MAIN)) fail(`README: ${MAIN} is not in the price table`);
for (const [, id, input, cached, output] of rows) {
  const current = model(id);
  if (!current) continue;
  const want = [current.pricing.prompt, current.pricing.input_cache_read, current.pricing.completion].map(perMillion);
  const have = [input, cached, output].map(Number);
  if (want.some((value, index) => value !== have[index])) fail(`README: ${id} shows $${have.join(" / $")}, live $${want.join(" / $")}`);
}

const main = model(MAIN);
if (main) {
  if (Number(codex.model_context_window) !== main.context_length) fail(`codex: model_context_window ${codex.model_context_window}, live ${main.context_length}`);
  if (Number(codex.model_auto_compact_token_limit) !== Math.floor(main.context_length * 0.7)) fail("codex: model_auto_compact_token_limit is not 70% of the window");

  const limits = block("limits");
  const cell = label => number(new RegExp(`\\|\\s*${label}\\s*\\|\\s*([\\d,]+)`).exec(limits)?.[1] ?? "NaN");
  if (cell("Context window") !== main.context_length) fail(`README: context window ${cell("Context window")}, live ${main.context_length}`);
  if (cell("Maximum output") !== main.max_output_tokens) fail(`README: maximum output ${cell("Maximum output")}, live ${main.max_output_tokens}`);
  if (!readsImages(main)) fail(`README says ${MAIN} reads images, the live list doesn't`);

  const hermes = block("hermes");
  if (!hermes.includes(`\`${MAIN}\``)) fail("README: Hermes model name changed");
  if (number(/Context length\s*\|\s*`([\d,]+)`/.exec(hermes)?.[1] ?? "NaN") !== main.context_length) fail(`README: Hermes context length is not ${main.context_length}`);

  // Every place in the README that states GLM-5.4's prices in words.
  const [input, cached, output] = [main.pricing.prompt, main.pricing.input_cache_read, main.pricing.completion].map(value => perMillion(value).toFixed(2));
  for (const [, a, b, c] of readme.matchAll(/\$(\d+\.\d\d) input, \$(\d+\.\d\d) cached input(?:,| and) \$(\d+\.\d\d) output/g)) {
    if (a !== input || b !== cached || c !== output) fail(`README: a sentence says $${a} / $${b} / $${c}, live $${input} / $${cached} / $${output}`);
  }

  // Cost example: 48,000 input tokens with 84% cached, 425 output tokens. Members pay 25% less.
  const cost = 48_000 * 0.16 * Number(main.pricing.prompt) + 48_000 * 0.84 * Number(main.pricing.input_cache_read) + 425 * Number(main.pricing.completion);
  const example = block("cost");
  for (const text of [`about ${(cost * 100).toFixed(1)} cents`, `${(cost * 75).toFixed(1)} cents for members`, `roughly ${Math.floor(5 / cost)} of those steps`]) {
    if (!example.includes(text)) fail(`README: the cost example should say "${text}"`);
  }
}

if (problems.length) {
  console.error(`${problems.length} difference(s) from https://oathbreaker.ai/v1/models:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`OK: setup files, prices, limits and the cost example match the live list (${live.size} models).`);
