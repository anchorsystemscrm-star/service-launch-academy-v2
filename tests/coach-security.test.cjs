const assert = require("node:assert/strict");
const fs = require("node:fs");
const { registerHooks } = require("node:module");
const path = require("node:path");
const { afterEach, beforeEach, test } = require("node:test");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(path.join(root, specifier.slice(2) + ".ts"), context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.endsWith(".ts")) return nextLoad(url, context);
    const source = ts.transpileModule(fs.readFileSync(new URL(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
    }).outputText;
    return { format: "commonjs", source, shortCircuit: true };
  }
});

const { POST } = require("../app/api/ai-coach/route.ts");
const { accountA, accountB } = require("./fixtures/local-records.json");
const originalFetch = global.fetch;
const fakeEnvironment = {
  NEXT_PUBLIC_SUPABASE_URL: "https://academy.test",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "fixture-server-key",
  OPENAI_API_KEY: "fixture-provider-key",
  OPENAI_BASE_URL: "https://provider.test/v1",
  AI_COACH_REQUESTS_PER_MINUTE: "3",
  AI_COACH_PRO_DAILY_UNITS: "20",
  AI_COACH_ELITE_DAILY_UNITS: "40",
  AI_COACH_GLOBAL_DAILY_UNITS: "300",
  AI_COACH_IMAGE_UNITS: "10"
};
const previousEnvironment = new Map();
const privateError = "secret-provider-marker";
let providerRequests;
let reservations;
let identityCalls;
let accounts;
let globalUnits;
let providerFailure;
let reservationFailure;
let authFailure;

function json(value, status = 200) {
  return Response.json(value, { status });
}

beforeEach(() => {
  for (const [name, value] of Object.entries(fakeEnvironment)) {
    previousEnvironment.set(name, process.env[name]);
    process.env[name] = value;
  }
  providerRequests = [];
  reservations = [];
  identityCalls = [];
  accounts = new Map();
  globalUnits = 0;
  providerFailure = "";
  reservationFailure = false;
  authFailure = false;

  global.fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const auth = request.headers.get("authorization");
    if (url.hostname === "academy.test" && url.pathname === "/auth/v1/user") {
      identityCalls.push(auth);
      if (authFailure) return json({ message: privateError }, 503);
      if (auth === "Bearer token.expired.fake") return json({ code: "bad_jwt", msg: "JWT expired" }, 401);
      const users = {
        "Bearer token.pro.fake": { id: accountA, app_metadata: { subscription_tier: "pro" } },
        "Bearer token.elite.fake": { id: accountB, app_metadata: { subscription_tier: "elite" } },
        "Bearer token.forged.fake": { id: accountA, app_metadata: {}, user_metadata: { subscription_tier: "elite" } }
      };
      return Object.hasOwn(users, auth) ? json(users[auth]) : json({ code: "bad_jwt", msg: "JWT invalid" }, 401);
    }
    if (url.hostname === "academy.test" && url.pathname === "/rest/v1/rpc/reserve_coach_usage") {
      assert.equal(auth, "Bearer fixture-server-key");
      const params = await request.json();
      reservations.push(params);
      if (reservationFailure) return json({ message: privateError }, 500);

      // Fixture models one atomic database decision. Real PostgreSQL locking is checked separately.
      const current = accounts.get(params.p_user_id) ?? { count: 0, units: 0 };
      if (globalUnits + params.p_units > params.p_global_day_limit) return json("global_limit");
      if (current.count >= params.p_minute_limit) return json("rate_limited");
      if (current.units + params.p_units > params.p_account_day_limit) return json("account_limit");
      accounts.set(params.p_user_id, { count: current.count + 1, units: current.units + params.p_units });
      globalUnits += params.p_units;
      return json("allowed");
    }
    if (url.hostname === "provider.test" && ["/v1/responses", "/v1/images/generations"].includes(url.pathname)) {
      const body = await request.json();
      providerRequests.push({ path: url.pathname, body });
      if (providerFailure === url.pathname) return json({ error: { message: privateError } }, 500);
      if (url.pathname.endsWith("/generations")) return json({ data: [{ b64_json: "fixture-image" }] });
      const format = body.text?.format?.name;
      let output = "Synthetic provider output";
      if (format === "coach_image_prompt_package") {
        output = JSON.stringify({
          prompt: "Synthetic image prompt", title: "Fixture", assetType: "logo", supportingText: "Fixture design",
          suggestions: ["Refine type", "Refine spacing", "Refine color"], transparentBackground: false
        });
      } else if (format === "coach_pricing_plan") {
        const packageDetails = { name: "Fixture package", price: "$100", includes: ["Synthetic service"], bestFor: "Fixture buyer" };
        output = JSON.stringify({
          starter: packageDetails, standard: packageDetails, premium: packageDetails, upsells: [], pricingNotes: []
        });
      }
      return json({ object: "response", output: [{ type: "message", content: [{ type: "output_text", text: output }] }] });
    }
    throw new Error("Unexpected mock request");
  };
});

afterEach(() => {
  global.fetch = originalFetch;
  for (const [name, value] of previousEnvironment) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

function send(token, data = { message: "Help me plan" }, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  return POST(new Request("https://academy.test/api/ai-coach", {
    method: "POST", headers, body: options.raw ?? JSON.stringify(data), duplex: "half"
  }));
}

test("missing, invalid and expired credentials are rejected, including cookie-only requests", async () => {
  assert.equal((await send(null, undefined, { headers: { Cookie: "sla-access-token=token.pro.fake; sla-tier=elite" } })).status, 401);
  assert.equal((await send("malformed")).status, 401);
  assert.equal((await send("token.invalid.fake")).status, 401);
  assert.equal((await send("token.expired.fake")).status, 401);
  assert.equal(identityCalls.length, 2);
  assert.equal(reservations.length, 0);
  assert.equal(providerRequests.length, 0);
});

test("verified metadata controls every mode and ignores forged tiers and inferred Elite mode", async () => {
  assert.equal((await send("token.forged.fake", { message: "Plan", context: { accessTier: "elite" } })).status, 403);
  for (const mode of ["marketing", "sop", "image"]) {
    const response = await send("token.pro.fake", { message: "Plan", requestedMode: mode, context: { accessTier: "elite" } });
    assert.equal(response.status, 403);
    assert.equal((await response.json()).requiredTier, "elite");
  }
  assert.equal((await send("token.pro.fake", { message: "Generate image" })).status, 403);
  assert.equal(reservations.length, 0);
  assert.equal(providerRequests.length, 0);
});

test("verified account owns usage; neither request identifiers nor business text select another account", async () => {
  const result = await send("token.pro.fake", { message: "Plan", userId: accountB, context: {
    userId: accountB, accessTier: "elite", businessId: "pressure-washing", businessName: "Fixture"
  } });
  assert.equal(result.status, 200);
  assert.equal(reservations[0].p_user_id, accountA);
  assert.equal(reservations[0].p_account_day_limit, 20);
  assert.equal(JSON.stringify(providerRequests).includes(accountB), false);
  assert.match(providerRequests[0].body.input, /Access tier: pro/);
  assert.equal((await send("token.elite.fake")).status, 200);
  assert.equal(reservations[1].p_user_id, accountB);
});

test("oversized declared and streamed requests, invalid modes and unbounded turns are rejected", async () => {
  const token = "token.pro.fake";
  assert.equal((await send(token, {}, { headers: { "Content-Length": "65537" } })).status, 413);
  const raw = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("x".repeat(40000)));
      controller.enqueue(new TextEncoder().encode("x".repeat(26000)));
      controller.close();
    }
  });
  assert.equal((await send(token, {}, { raw })).status, 413);
  assert.equal((await send(token, { message: "x".repeat(2001) })).status, 400);
  assert.equal((await send(token, { message: "Hi", requestedMode: "other" })).status, 400);
  assert.equal((await send(token, { message: "Hi", conversation: { recentMessages: Array(7).fill({ role: "user", content: "x" }) } })).status, 400);
  assert.equal((await send(token, { message: "Hi", conversation: { recentMessages: [{ role: "system", content: "x" }] } })).status, 400);
  assert.equal((await send(token, { message: "Hi" }, { headers: { "Content-Type": "text/plain" } })).status, 415);
  assert.equal(reservations.length, 0);
  assert.equal(providerRequests.length, 0);
});

test("rate limit returns 429 and Retry-After before generation", async () => {
  process.env.AI_COACH_REQUESTS_PER_MINUTE = "1";
  assert.equal((await send("token.pro.fake")).status, 200);
  const limited = await send("token.pro.fake");
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "60");
  assert.equal((await limited.json()).code, "rate_limited");
  assert.equal(providerRequests.length, 1);
});

test("daily account and global limits apply before generation", async () => {
  process.env.AI_COACH_PRO_DAILY_UNITS = "1";
  process.env.AI_COACH_GLOBAL_DAILY_UNITS = "2";
  assert.equal((await send("token.pro.fake")).status, 200);
  const account = await send("token.pro.fake");
  assert.equal(account.status, 429);
  assert.equal((await account.json()).code, "account_limit");
  assert.equal((await send("token.elite.fake")).status, 200);
  const global = await send("token.elite.fake");
  assert.equal(global.status, 429);
  assert.equal((await global.json()).code, "global_limit");
  assert.equal(providerRequests.length, 2);
});

test("concurrent calls generate only after a successful reservation", async () => {
  process.env.AI_COACH_PRO_DAILY_UNITS = "2";
  process.env.AI_COACH_REQUESTS_PER_MINUTE = "10";
  const responses = await Promise.all(Array.from({ length: 8 }, () => send("token.pro.fake")));
  assert.equal(responses.filter((result) => result.status === 200).length, 2);
  assert.equal(responses.filter((result) => result.status === 429).length, 6);
  assert.equal(providerRequests.length, 2);
});

test("authentication and reservation outages fail closed with generic errors", async () => {
  authFailure = true;
  const auth = await send("token.pro.fake");
  assert.equal(auth.status, 503);
  assert.equal((await auth.text()).includes(privateError), false);
  assert.equal(reservations.length, 0);
  authFailure = false;
  reservationFailure = true;
  const usage = await send("token.pro.fake");
  assert.equal(usage.status, 503);
  assert.equal((await usage.text()).includes(privateError), false);
  assert.equal(providerRequests.length, 0);
});

test("provider failures never forward details or retry and still consume reserved usage", async () => {
  providerFailure = "/v1/responses";
  const response = await send("token.pro.fake");
  assert.equal(response.status, 503);
  assert.equal((await response.text()).includes(privateError), false);
  assert.equal(providerRequests.length, 1);
  assert.equal(accounts.get(accountA).units, 1);
  providerFailure = "/v1/images/generations";
  const image = await send("token.elite.fake", { message: "Make a logo", requestedMode: "image" });
  assert.equal(image.status, 200); // Preserve the design-direction fallback.
  const fallback = await image.json();
  assert.match(fallback.text, /Image generation is temporarily unavailable/);
  assert.equal(JSON.stringify(fallback).includes(privateError), false);
  assert.equal(accounts.get(accountB).units, 10);
});

test("all permitted modes return output and generation has bounded provider settings", async () => {
  process.env.AI_COACH_REQUESTS_PER_MINUTE = "10";
  for (const mode of ["general", "pricing", "checklist", "script", "followup", "marketing", "sop", "image"]) {
    const token = ["marketing", "sop", "image"].includes(mode) ? "token.elite.fake" : "token.pro.fake";
    const response = await send(token, { message: "Synthetic prompt", requestedMode: mode });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    const result = await response.json();
    assert.equal(result.mode, mode);
    assert.ok(result.text);
    assert.ok(result.updatedSummary);
    if (mode === "pricing") assert.equal(result.structured.starter.price, "$100");
    if (mode === "image") assert.deepEqual(result.image.b64_json, ["fixture-image"]);
  }
  for (const { path, body } of providerRequests) {
    if (path === "/v1/responses") {
      assert.equal(body.store, false);
      assert.ok(body.max_output_tokens <= 2500);
    } else {
      assert.equal(body.n, 1);
    }
  }
});


test("unfinished checkout remains disabled even with Stripe configuration", async () => {
  const { GET } = require("../app/api/checkout/route.ts");
  const previousKey = process.env.STRIPE_SECRET_KEY;
  process.env.STRIPE_SECRET_KEY = "fixture-stripe-key";
  try {
    for (const plan of ["core", "pro", "elite"]) {
      const response = await GET(new Request("https://academy.test/api/checkout?plan=" + plan));
      assert.equal(response.status, 503);
      assert.equal(response.headers.get("Cache-Control"), "no-store");
      assert.equal(response.headers.get("Location"), null);
    }
  } finally {
    if (previousKey === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = previousKey;
  }
});
