import "../dist/library.js";

const { works, authors } = globalThis.ADEBI;
const model = "@cf/google/gemma-4-26b-a4b-it";
const maxBodyBytes = 1024;
const maxOutputTokens = 256;
const dailyBudget = 7000;
const utcDayMillis = 86_400_000;
const encoder = new TextEncoder();
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function json(body, status = 200, extraHeaders = {}) {
  return Response.json(body, { status, headers: { ...headers, ...extraHeaders } });
}

async function readInput(request) {
  if (!request.body || Number(request.headers.get("Content-Length")) > maxBodyBytes) return null;
  const reader = request.body.getReader();
  const buffer = new Uint8Array(maxBodyBytes);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value.byteLength > maxBodyBytes - length) {
      await reader.cancel();
      return null;
    }
    buffer.set(value, length);
    length += value.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, length)));
}

function lessonPrompt(work) {
  const author = authors[work.author];
  const facts = {
    атауы: work.title,
    авторы: [author.name, work.authorBio ?? author.bio],
    мазмұны: work.summary,
    ойы: work.idea,
    құрылымы: work.chapters,
    оқиға: work.steps,
    кейіпкерлері: work.characters,
    дәйексөздер: work.quotes.map(([line]) => line),
    талқылау: work.ask
  };
  return [
    "Сен 5-сынып оқушысына қазақ әдебиетін үйренуге көмектесесің.",
    "Осы шығарманың сабақ материалына сүйен. Қазақ тілінде 2–4 қысқа сөйлем жаз.",
    "Жауап сабақта болмаса, соны айт та, осы шығармаға қатысты сұрақ ұсын.",
    "Дәйексөзді сабақтағы қалпында келтір. Тест сұрағына дайын жауап ұсынбай, ойлануға көмектес.",
    "Жеке мәлімет сұрама. Жауапты қарапайым мәтінмен жаз.",
    "Сабақ материалы: " + JSON.stringify(facts)
  ].join("\n");
}

function reserveCost(prompt, question) {
  // Use UTF-8 bytes as a conservative input estimate and allow for the chat template.
  // Round up from Gemma 4's published rates and reserve all permitted output tokens.
  const inputEstimate = encoder.encode(prompt + question).byteLength + 512;
  return Math.ceil((inputEstimate * 9100 + maxOutputTokens * 27300) / 1_000_000);
}

export class AssistantBudget {
  constructor(state) {
    this.storage = state.storage;
  }

  async fetch(request) {
    const cost = Number(await request.text());
    if (!Number.isSafeInteger(cost) || cost < 1 || cost > dailyBudget) {
      return new Response(null, { status: 400 });
    }

    const now = Date.now();
    const day = Math.floor(now / utcDayMillis);
    const reserved = this.storage.transactionSync(() => {
      const current = this.storage.kv.get("usage");
      const spent = current?.day === day ? current.spent : 0;
      if (spent + cost > dailyBudget) return false;
      this.storage.kv.put("usage", { day, spent: spent + cost });
      return true;
    });
    if (reserved) return new Response(null, { status: 204 });

    const secondsUntilReset = Math.ceil(((day + 1) * utcDayMillis - now) / 1000);
    return new Response(null, { status: 429, headers: { "Retry-After": String(secondsUntilReset) } });
  }
}

async function answer(request, env, url) {
  if (request.method !== "POST") return json({ error: "method" }, 405, { Allow: "POST" });
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
  const type = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return json({ error: "content-type" }, 415);

  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip || !env.AI || !env.AI_RATE_LIMIT || !env.AI_BUDGET) {
    return json({ error: "unavailable" }, 503);
  }
  try {
    const { success } = await env.AI_RATE_LIMIT.limit({ key: ip });
    if (!success) return json({ error: "rate-limit" }, 429, { "Retry-After": "60" });
  } catch {
    return json({ error: "unavailable" }, 503);
  }

  const input = await readInput(request).catch(() => null);
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  if (!question || question.length > 160 || typeof input?.workId !== "string" || !Object.hasOwn(works, input.workId)) {
    return json({ error: "input" }, 400);
  }
  const prompt = lessonPrompt(works[input.workId]);
  try {
    const reservation = await env.AI_BUDGET.getByName("adebi-lab").fetch(
      new Request("https://assistant-budget.internal/reserve", {
        method: "POST",
        body: String(reserveCost(prompt, question))
      })
    );
    if (reservation.status === 429) {
      return json({ error: "daily-budget" }, 429, { "Retry-After": reservation.headers.get("Retry-After") });
    }
    if (reservation.status !== 204) return json({ error: "unavailable" }, 503);

    const result = await env.AI.run(model, {
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: question }
      ],
      chat_template_kwargs: { enable_thinking: false },
      temperature: 0.25,
      max_tokens: maxOutputTokens
    });
    const reply = result?.response ?? result?.choices?.[0]?.message?.content;
    const text = typeof reply === "string"
      ? reply.replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "").trim()
      : "";
    if (text && text.length <= 1400) return json({ text });
  } catch {
    // The browser can answer from its copy of the lesson when the service is unavailable.
  }
  return json({ error: "unavailable" }, 503);
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/ai") return answer(request, env, url);
    if (url.pathname === "/runtime-config.js" && env.AI && request.method === "GET") {
      return new Response('const ADEBI_CHAT_ENDPOINT = "/api/ai";', {
        headers: { ...headers, "Content-Type": "application/javascript; charset=utf-8" }
      });
    }
    return env.ASSETS.fetch(request);
  }
};
