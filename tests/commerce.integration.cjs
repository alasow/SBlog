// Run only against the disposable fixture database described in docs/commerce.md.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const url = new URL(process.env.COMMERCE_TEST_DATABASE_URL || "http://invalid");
if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" || url.port !== "55439" || url.pathname !== "/sarmad_commerce_test") {
  throw new Error("Refusing to run outside the disposable local test database.");
}
process.env.DATABASE_URL = url.href;
process.env.DATABASE_SSL = "false";
process.env.EVC_MERCHANT_NUMBER = "test-only";
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith("@/") ? path.join(process.cwd(), "src", name.slice(2)) : name, ...args);
};
require.extensions[".ts"] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, file);
const { pool } = require("../src/lib/db.ts");
const { createOrder, settleOrder, assignSeat } = require("../src/lib/server/commerce.ts");
const { getCourseCatalog, enrollCourse } = require("../src/lib/course-access.ts");
const { randomUUID } = require("node:crypto");
const buyer = "00000000-0000-0000-0000-000000000001";
const seat = "00000000-0000-0000-0000-000000000003";
const session = id => ({ user: { id } });
const order = input => createOrder(buyer, { provider: "evc", requestKey: randomUUID(), ...input });

async function run() {
  await assert.rejects(order({ kind: "course", courseIds: [1], expectedCents: 1 }), /price changed/i);
  const key = randomUUID();
  const input = { kind: "course", courseIds: [1], expectedCents: 2500, requestKey: key };
  const first = await order(input);
  const duplicate = await order(input);
  assert.equal(first.order.id, duplicate.order.id);
  assert.equal(duplicate.created, false);
  assert.equal((await getCourseCatalog(session(buyer)))[0].purchased, false);
  await settleOrder(first.order.id, "course-reference", "evc");
  await settleOrder(first.order.id, "course-reference", "evc");
  assert.equal((await getCourseCatalog(session(buyer)))[0].purchased, true);
  await pool.query("UPDATE commerce_orders SET status = 'refunded' WHERE id = $1", [first.order.id]);
  assert.equal((await getCourseCatalog(session(buyer)))[0].purchased, false);
  const plan = await order({ kind: "all_access", expectedCents: 1900 });
  await settleOrder(plan.order.id, "plan-reference", "evc");
  assert.equal((await getCourseCatalog(session(buyer)))[0].plan_unlocked, true);
  assert.equal((await enrollCourse(buyer, 1)).ok, true);
  const renewal = await order({ kind: "all_access", expectedCents: 1900 });
  await settleOrder(renewal.order.id, "renewal-reference", "evc");
  const periods = (await pool.query("SELECT starts_at, expires_at FROM commerce_grants WHERE order_id IN ($1, $2) ORDER BY starts_at", [plan.order.id, renewal.order.id])).rows;
  assert.equal(periods[0].expires_at.getTime(), periods[1].starts_at.getTime());
  await pool.query("UPDATE commerce_grants SET starts_at = NOW() - INTERVAL '60 days', expires_at = NOW() - INTERVAL '1 day' WHERE order_id IN ($1, $2)", [plan.order.id, renewal.order.id]);
  const expired = (await getCourseCatalog(session(buyer)))[0];
  assert.equal(expired.plan_unlocked, false);
  assert.equal(expired.enrolled, false);
  const institution = await order({ kind: "institution", seats: 1, institutionName: "Test Institute", expectedCents: 500 });
  await settleOrder(institution.order.id, "institution-reference", "evc");
  await assignSeat(institution.order.id, buyer, "seat@example.invalid");
  assert.equal((await getCourseCatalog(session(seat)))[0].plan_unlocked, true);
  await assert.rejects(assignSeat(institution.order.id, buyer, "test@example.invalid"), /seats/i);
  await pool.query("UPDATE commerce_orders SET status = 'refunded' WHERE id = $1", [institution.order.id]);
  assert.equal((await getCourseCatalog(session(seat)))[0].plan_unlocked, false);
  console.log("Commerce integration checks passed.");
}
run().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => pool.end());
