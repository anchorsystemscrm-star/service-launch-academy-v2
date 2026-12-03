const assert = require("node:assert/strict");
const fs = require("node:fs");
const { registerHooks } = require("node:module");
const path = require("node:path");
const { afterEach, beforeEach, test } = require("node:test");
const { pathToFileURL } = require("node:url");
const ts = require("typescript");
const fixture = require("./fixtures/local-records.json");

const root = path.resolve(__dirname, "..");
const storageUrl = pathToFileURL(path.join(root, "utils/storage.ts")).href;
const hookPath = path.join(__dirname, "storage-hook-harness.cjs");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(path.join(root, specifier.slice(2) + ".ts"), context);
    }
    if (specifier === "react" && context.parentURL === storageUrl) {
      return nextResolve(hookPath, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.endsWith(".ts")) return nextLoad(url, context);
    const source = ts.transpileModule(fs.readFileSync(new URL(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
    }).outputText;
    return { format: "commonjs", source, shortCircuit: true };
  }
});

const { mountHook, unmountHooks } = require("./storage-hook-harness.cjs");
const storage = require("../utils/storage.ts");
const { clearSupabaseBrowserSession } = require("../lib/supabaseClient.ts");
const { businesses } = require("../data/businesses.ts");
const bench = require("../utils/benchmarks.ts");
const access = require("../utils/access.ts");
const business = businesses.find(({ id }) => id === fixture.service);
const { accountA, accountB } = fixture;

let records;
let cookies;
function seed(namespace, entries) {
  for (const [key, value] of Object.entries(entries)) {
    records.set(namespace ? `${key}:${namespace}` : key, JSON.stringify(value));
  }
}

function establish(id = accountA, tier = "pro") {
  return storage.bindClientSession({
    access_token: "synthetic-token",
    expires_at: 2000000000,
    user: { id, app_metadata: { subscription_tier: tier }, user_metadata: {} }
  });
}

beforeEach(() => {
  records = new Map();
  cookies = new Map();
  global.window = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (key) => records.get(key) ?? null,
      setItem: (key, value) => records.set(key, value),
      removeItem: (key) => records.delete(key)
    }
  });
  global.document = {
    get cookie() {
      return [...cookies].map(([key, value]) => `${key}=${value}`).join("; ");
    },
    set cookie(value) {
      const [assignment, ...attributes] = value.split("; ");
      const [key, stored] = assignment.split("=");
      if (attributes.includes("expires=Thu, 01 Jan 1970 00:00:00 GMT")) cookies.delete(key);
      else cookies.set(key, stored);
    }
  };
  seed(accountA, fixture.records);
  seed(accountB, fixture.accountBRecords);
  seed(null, fixture.unowned);
});

afterEach(() => {
  unmountHooks();
  delete global.window;
  delete global.document;
});

test("missing session detaches identity, and reauthentication recovers all scoped records", () => {
  establish();
  seed(null, fixture.unowned);
  const originals = [...records].filter(([key]) => key.endsWith(accountA));
  storage.suspendScopedClientState();
  storage.suspendScopedClientState();
  assert.deepEqual(storage.readClientAccessProfile(), { userId: null, selectedBusinessId: null, tier: "preview" });
  assert.equal(cookies.size, 0);
  assert.equal(mountHook(() => storage.useSavedCoachOutputs(business.id)).current().savedOutputs.length, 0);
  for (const [key, value] of originals) assert.equal(records.get(key), value);
  establish();
  for (const [key, value] of originals) assert.equal(records.get(key), value);
  assert.equal(storage.readClientAccessProfile().selectedBusinessId, business.id);
  assert.equal(cookies.get("sla-tier"), "pro");
  assert.equal(records.has("sla_suspended_user_id"), false);
  assert.equal(records.has("sla_chat_map"), true);
});

test("confirmed sign-out purges current or suspended workspace and clears session mirrors", () => {
  establish();
  storage.suspendScopedClientState();
  storage.clearScopedClientState();
  assert.equal([...records.keys()].some((key) => key.endsWith(accountA)), false);
  assert.equal(records.has("sla_chat_map"), false);
  assert.equal(records.has("sla_business_panel_map:anonymous"), false);
  assert.equal(cookies.size, 0);
  assert.equal(storage.readClientAccessProfile().userId, null);
  assert.equal(records.get(`sla_selected_business:${accountB}`), JSON.stringify(business.id));
  establish();
  assert.equal(storage.readClientAccessProfile().selectedBusinessId, null);
});

test("browser sign-out fallback removes only the existing Supabase project's auth keys", () => {
  const previous = process.env.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture-project.supabase.co";
  try {
    const auth = "sb-fixture-project-auth-token";
    for (const key of [auth, auth + "-user", auth + "-code-verifier", "sb-unrelated-auth-token"]) {
      records.set(key, "synthetic");
    }
    clearSupabaseBrowserSession();
    assert.equal([...records.keys()].some((key) => key.startsWith(auth)), false);
    assert.equal(records.has("sb-unrelated-auth-token"), true);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previous;
  }
});

test("switching users from either an active or a suspended session isolates reads and stale writes", () => {
  for (const suspend of [false, true]) {
    seed(accountA, fixture.records);
    establish();
    seed(accountB, fixture.accountBRecords);
    const panel = mountHook(() => storage.useBusinessPanel(business, [], [], bench.defaultKpiData));
    const staleWriter = panel.current().setField;
    assert.equal(panel.current().panel.businessName, "Synthetic A");
    if (suspend) storage.suspendScopedClientState();
    establish(accountB, "core");
    staleWriter("businessName", "Stale A");
    assert.equal(panel.current().panel.businessName, "Synthetic B");
    assert.equal([...records.keys()].some((key) => key.endsWith(accountA)), false);
    assert.equal(cookies.get("sla-tier"), "core");
  }
});

test("first binding clears unowned records and Coach recovers only account-scoped legacy chat", () => {
  records.delete(`sla_coach_conversation_map:${accountA}`);
  const intro = { id: "intro", role: "assistant", content: "Fresh conversation", createdAt: "2026-03-25T12:00:00Z" };
  establish();
  assert.equal(records.has("sla_chat_map"), false);
  assert.equal(records.has("sla_business_panel_map:anonymous"), false);
  const a = mountHook(() => storage.useCoachConversation(business.id, intro));
  assert.equal(a.current().messages[0].content, "Account A legacy chat");
  seed(null, fixture.unowned);
  establish(accountB, "elite");
  const b = mountHook(() => storage.useCoachConversation(business.id, intro));
  assert.equal(b.current().messages[0].content, intro.content);
});

test("selection and active Blueprint are separate, and edits survive hook remounts", () => {
  establish();
  const selected = mountHook(storage.useSelectedBusiness);
  const active = mountHook(storage.useActiveBlueprint);
  assert.equal(selected.current().selectedBusinessId, business.id);
  assert.equal(active.current().activeBlueprintId, "window-cleaning");
  selected.current().setSelectedBusinessId("gutter-cleaning");
  assert.equal(cookies.get("sla-selected-business"), "gutter-cleaning");
  assert.equal(active.current().activeBlueprintId, "window-cleaning");
  active.current().setActiveBlueprintId("gutter-cleaning");
  const panel = () => storage.useBusinessPanel(business, [], [], bench.defaultKpiData);
  const editor = mountHook(panel);
  assert.equal(editor.current().panel.generalNotes, "Fixture notes");
  editor.current().setField("generalNotes", "Edited");
  editor.current().setFields({ starterOffer: "New offer", marketNotes: "" });
  const reopened = mountHook(panel).current();
  assert.equal(reopened.panel.generalNotes, "Edited");
  assert.equal(reopened.panel.starterOffer, "New offer");
  assert.equal(reopened.panel.marketNotes, "");
  assert.ok(Number.isFinite(Date.parse(reopened.updatedAt)));
  assert.equal(mountHook(storage.useActiveBlueprint).current().activeBlueprintId, "gutter-cleaning");
});

test("legacy week arrays load and task and week toggles preserve each other's records", () => {
  establish();
  const progress = mountHook(() => storage.useBlueprintProgress(business.id, business.executionPlan));
  const existingWeeks = fixture.records.sla_progress_map[business.id];
  const snapshot = progress.current();
  assert.deepEqual(snapshot.progress, existingWeeks);
  assert.equal(bench.getChecklistCompletion(snapshot.taskProgress).completed, 0);
  snapshot.setTaskComplete(0, 0, true);
  snapshot.setWeekComplete(1, true);
  const reloaded = mountHook(() => storage.useBlueprintProgress(business.id, business.executionPlan)).current();
  assert.equal(reloaded.taskProgress[0][0], true);
  assert.equal(reloaded.progress[0], true);
  assert.equal(reloaded.progress[1], true);
  assert.equal(reloaded.progress[2], true);
  assert.equal(bench.getExecutionStageStatus(reloaded.progress, reloaded.taskProgress, 0), "in_progress");
  for (const [taskIndex] of business.executionPlan[0].checklist.entries()) {
    snapshot.setTaskComplete(0, taskIndex, true);
  }
  assert.equal(bench.getExecutionStageStatus(progress.current().progress, progress.current().taskProgress, 0), "completed");
  snapshot.setTaskComplete(0, 0, false);
  snapshot.setWeekComplete(0, false);
  assert.equal(progress.current().taskProgress[0][0], false);
  assert.equal(progress.current().progress[0], false);
});

test("KPI snapshot persists and score switches at three of four minimums", () => {
  establish();
  const editor = () => storage.useKpiState(business.id, bench.defaultKpiData);
  assert.equal(mountHook(editor).current().kpis.revenue, 450);
  const target = business.phaseBenchmarks[0];
  const at = { ...bench.defaultKpiData, leads: target.leads[0], quotes: target.quotes[0], jobs: target.jobs[0], revenue: target.revenue[0] };
  const progress = Array(13).fill(false);
  assert.equal(bench.getTrackStatus(business, progress, at).score, 4);
  const three = { ...at, revenue: at.revenue - 1 };
  assert.equal(bench.getTrackStatus(business, progress, three).onTrack, true);
  const two = { ...three, jobs: at.jobs - 1 };
  assert.equal(bench.getTrackStatus(business, progress, two).onTrack, false);
  mountHook(editor).current().setKpis(at);
  assert.deepEqual(mountHook(editor).current().kpis, at);
  assert.deepEqual([0, 2, 3, 4, 5, 8, 9, 13].map((n) => bench.getPhaseIndexByProgress(progress.map((_, i) => i < n))), [0, 0, 1, 1, 2, 2, 3, 3]);
});

test("existing tier levels, Coach modes and saved output limits are preserved", () => {
  const tiers = ["preview", "core", "pro", "elite"];
  for (const [i, tier] of tiers.entries()) {
    for (const [j, minimum] of tiers.entries()) assert.equal(access.hasTierAccess(tier, minimum), i >= j);
    assert.equal(access.canUseCoachMode(tier, "script"), i >= 2);
    assert.equal(access.canUseCoachMode(tier, "image"), i === 3);
    assert.equal(access.getCoachSaveLimit(tier), [0, 0, 12, 50][i]);
  }
});

test("starter saves actual artifacts, isolates accounts and services, and clears on sign-out", () => {
  const starter = require("../utils/blueprintStarter.ts");
  const id = starter.STARTER_BUSINESS_ID;
  const offer = { service: "Exterior window cleaning", included: "Glass and sills", extra: "Screens" };
  establish();
  const hook = mountHook(() => storage.useBlueprintStarter(id));
  assert.equal(starter.nextStarterStep(hook.current().work), "offer");
  hook.current().save("offer", offer);
  assert.deepEqual(hook.current().work, { offer });
  assert.equal(starter.nextStarterStep(hook.current().work), "price");
  assert.deepEqual(mountHook(() => storage.useBlueprintStarter("lawn-care-landscaping")).current().work, {});
  assert.deepEqual(mountHook(() => storage.useBlueprintStarter(id)).current().work, { offer });
  storage.suspendScopedClientState();
  assert.deepEqual(hook.current().work, {});
  establish();
  assert.deepEqual(hook.current().work, { offer });
  storage.clearScopedClientState();
  assert.equal([...records.keys()].some((key) => key === `sla_blueprint_starter_v1:${accountA}`), false);
  establish(accountB);
  assert.deepEqual(hook.current().work, {});
});

test("starter practice math and quote use saved inputs in cents", () => {
  const starter = require("../utils/blueprintStarter.ts");
  const fields = { minutes: "120", rate: "30", supplies: "5", travel: "7", charge: "95" };
  const price = starter.getStarterPrice(fields);
  assert.deepEqual(price, { fields, timeCost: 6000, jobCost: 7200, charge: 9500, left: 2300 });
  assert.equal(starter.getStarterPrice({ ...fields, minutes: "1", rate: "10.01" }).timeCost, 17);
  assert.equal(starter.getStarterPrice({ ...fields, charge: "71.90" }).left, -10);
  assert.equal(starter.getStarterPrice({ ...fields, charge: "0" }), null);
  assert.equal(starter.getStarterPrice({ ...fields, charge: "1e3" }), null);
  assert.equal(starter.getStarterPrice({ ...fields, supplies: "4.123" }), null);
  const offer = starter.cleanStarterOffer({ service: "Exterior windows. ", included: " Glass and sills ", extra: " screens " });
  assert.equal(starter.starterOfferText(offer), "Exterior windows. Includes: Glass and sills. Extra: screens.");
  const quote = starter.starterQuote(offer, price, "Weekend Shine");
  assert.match(quote, /From: Weekend Shine/);
  assert.match(quote, /Not included in this price: Screens\./);
  assert.match(quote, /Practice total: \$95\.00/);
  assert.equal(starter.starterCount({ offer, price, quote }), 3);
});
