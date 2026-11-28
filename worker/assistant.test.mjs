import assert from "node:assert/strict";
import { test } from "node:test";
import worker, { AssistantBudget } from "./assistant.mjs";

const origin = "https://adebi.example";

function request(body = { workId: "qozha", question: "Қожа неге өз тәртібін түзеткісі келді?" }) {
  return new Request(origin + "/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": "192.0.2.1" },
    body: JSON.stringify(body)
  });
}

function budgetRequest(cost) {
  return new Request("https://assistant-budget.internal/reserve", {
    method: "POST",
    body: String(cost)
  });
}

test("Gemma runs only after the network limit and daily reservation", async () => {
  const calls = [];
  const env = {
    AI_RATE_LIMIT: { async limit({ key }) {
      assert.equal(key, "192.0.2.1");
      calls.push("limit");
      return { success: true };
    } },
    AI_BUDGET: { getByName() {
      return { async fetch(reservation) {
        const cost = Number(await reservation.text());
        assert.ok(Number.isInteger(cost) && cost > 7 && cost < 300);
        calls.push("reserve");
        return new Response(null, { status: 204 });
      } };
    } },
    AI: { async run() {
      calls.push("generate");
      return { response: "Қожа өз қателіктерін түсінді." };
    } }
  };
  const reply = await worker.fetch(request(), env);
  assert.equal(reply.status, 200);
  assert.equal((await reply.json()).text, "Қожа өз қателіктерін түсінді.");
  assert.deepEqual(calls, ["limit", "reserve", "generate"]);
});

test("a throttled network gets 429 before the model or budget is called", async () => {
  const env = { AI: {}, AI_BUDGET: {}, AI_RATE_LIMIT: { async limit() { return { success: false }; } } };
  const reply = await worker.fetch(request(), env);
  assert.equal(reply.status, 429);
  assert.equal(reply.headers.get("Retry-After"), "60");
  assert.equal((await reply.json()).error, "rate-limit");
});

test("bad input consumes no daily budget, and a depleted budget prevents inference", async () => {
  let reserved = 0;
  const env = {
    AI_RATE_LIMIT: { async limit() { return { success: true }; } },
    AI_BUDGET: { getByName() {
      return { async fetch() {
        reserved++;
        return new Response(null, { status: 429, headers: { "Retry-After": "3600" } });
      } };
    } },
    AI: { async run() { assert.fail("AI must not run"); } }
  };
  assert.equal((await worker.fetch(request({}), env)).status, 400);
  assert.equal(reserved, 0);
  const reply = await worker.fetch(request(), env);
  assert.equal(reply.status, 429);
  assert.equal(reply.headers.get("Retry-After"), "3600");
  assert.equal((await reply.json()).error, "daily-budget");
  assert.equal(reserved, 1);
});

test("unavailable protective bindings fail closed", async () => {
  let generated = false;
  const reply = await worker.fetch(request(), { AI: { async run() { generated = true; } } });
  assert.equal(reply.status, 503);
  assert.equal(generated, false);
});

test("daily reservations survive object restarts, enforce the cap, and reset UTC midnight", async t => {
  const data = new Map();
  const kv = { get: data.get.bind(data), put: data.set.bind(data) };
  const state = { storage: { kv, transactionSync(callback) { return callback(); } } };
  t.mock.method(Date, "now", () => Date.UTC(2026, 10, 28, 23, 59, 59));
  const budget = new AssistantBudget(state);
  const reservations = await Promise.all(Array.from({ length: 8 }, () => budget.fetch(budgetRequest(1000))));
  assert.equal(reservations.filter(reply => reply.status === 204).length, 7);
  const overloaded = await new AssistantBudget(state).fetch(budgetRequest(1));
  assert.equal(overloaded.status, 429);
  assert.equal(overloaded.headers.get("Retry-After"), "1");
  Date.now.mock.mockImplementation(() => Date.UTC(2026, 10, 29));
  assert.equal((await budget.fetch(budgetRequest(1000))).status, 204);
});
