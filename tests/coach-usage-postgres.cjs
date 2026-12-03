// Run only against a fresh, disposable, Unix-socket-only PostgreSQL cluster.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { Client } = require("pg");
const { accountA, accountB } = require("./fixtures/local-records.json");

const host = process.env.COACH_TEST_PG_SOCKET;
const port = Number(process.env.COACH_TEST_PG_PORT);
assert.ok(host?.startsWith("/tmp/") && Number.isInteger(port) && port > 1024, "Provide a disposable local PostgreSQL Unix socket and port.");

async function connect() {
  const client = new Client({ host, port, database: "postgres", user: "coach_test_owner", ssl: false });
  await client.connect();
  return client;
}

async function reserve(client, user, { units = 1, minute = 20, daily = 20, global = 100 } = {}) {
  const { rows } = await client.query("select public.reserve_coach_usage($1, $2, $3, $4, $5) as decision", [
    user, units, minute, daily, global
  ]);
  return rows[0].decision;
}

async function main() {
  const clients = [];
  try {
    const owner = await connect();
    clients.push(owner);
    await owner.query("create role anon; create role authenticated; create role service_role");
    await owner.query(readFileSync(join(__dirname, "../supabase/migrations/202611270001_coach_usage.sql"), "utf8"));

    for (const role of ["anon", "authenticated"]) {
      const unprivileged = await connect();
      clients.push(unprivileged);
      await unprivileged.query(`set role ${role}`);
      await assert.rejects(reserve(unprivileged, accountA), { code: "42501" });
      await assert.rejects(unprivileged.query("select * from public.coach_usage_windows"), { code: "42501" });
    }

    const callers = [];
    for (let index = 0; index < 8; index++) {
      const caller = await connect();
      clients.push(caller);
      await caller.query("set role service_role");
      callers.push(caller);
    }

    assert.equal(await reserve(callers[0], accountA, { minute: 1 }), "allowed");
    assert.equal(await reserve(callers[0], accountA, { minute: 1 }), "rate_limited");
    await owner.query("truncate public.coach_usage_windows");
    assert.equal(await reserve(callers[0], accountA, { units: 10, daily: 11 }), "allowed");
    assert.equal(await reserve(callers[0], accountA, { units: 10, daily: 11 }), "account_limit");
    assert.equal(await reserve(callers[0], accountA, { daily: 11 }), "allowed");

    await owner.query("truncate public.coach_usage_windows");
    const sameAccount = await Promise.all(callers.map((client) => reserve(client, accountA, { daily: 2 })));
    assert.equal(sameAccount.filter((result) => result === "allowed").length, 2);
    assert.equal(sameAccount.filter((result) => result === "account_limit").length, 6);
    const crossAccount = await Promise.all(callers.map((client, index) => reserve(client, index % 2 ? accountA : accountB, { global: 5 })));
    assert.equal(crossAccount.filter((result) => result === "allowed").length, 3);
    assert.equal(crossAccount.filter((result) => result === "global_limit").length, 5);

    // Force prior windows to verify rollover without waiting for a real UTC boundary.
    await owner.query("update public.coach_usage_windows set window_day = current_date - 1, window_minute = now() - interval '1 minute'");
    assert.equal(await reserve(callers[0], accountA, { minute: 1, daily: 1, global: 1 }), "allowed");
    assert.equal(await reserve(callers[0], accountB, { minute: 1, daily: 1, global: 1 }), "global_limit");
    console.log("PASS: PostgreSQL role restrictions, rate and weighted usage, concurrent account/global ceilings and rollover");
  } finally {
    await Promise.all(clients.map((client) => client.end()));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
