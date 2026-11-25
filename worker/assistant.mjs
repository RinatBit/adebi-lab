import "../dist/library.js";

const { works, authors } = globalThis.ADEBI;
const model = "@cf/google/gemma-4-26b-a4b-it";
const maxBodyBytes = 1024;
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

async function answer(request, env, url) {
  if (request.method !== "POST") return json({ error: "method" }, 405, { Allow: "POST" });
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
  const type = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return json({ error: "content-type" }, 415);

  const input = await readInput(request).catch(() => null);
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  if (!question || question.length > 160 || typeof input?.workId !== "string" || !Object.hasOwn(works, input.workId)) {
    return json({ error: "input" }, 400);
  }
  if (!env.AI) return json({ error: "unavailable" }, 503);

  try {
    const result = await env.AI.run(model, {
      messages: [
        { role: "system", content: lessonPrompt(works[input.workId]) },
        { role: "user", content: question }
      ],
      chat_template_kwargs: { enable_thinking: false },
      temperature: 0.25,
      max_tokens: 256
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
