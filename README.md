# Әдеби LAB

I created Әдеби LAB to help fifth graders in Kazakh-medium schools discover the literary works in their textbooks and develop an interest in Kazakh literature.

Students choose a publisher and a work, then explore the author, plot and characters in short steps. They can listen to a character monologue, read an illustrated comic and take a short quiz. The entire site is in Kazakh, including **Көмекші**, a study assistant that answers questions about the selected work.

[Open the live site](https://adebi-lab.adebi-lab.workers.dev)

## Mobile screenshots

| Home | Story summary | Comic |
| --- | --- | --- |
| <img src="screenshots/mobile-home.png" alt="Әдеби LAB homepage on a phone" width="245"> | <img src="screenshots/mobile-summary.png" alt="A Kazakh story summary on a phone" width="245"> | <img src="screenshots/mobile-comic.png" alt="An illustrated story panel in the mobile comic reader" width="245"> |

## Project files

- [`dist/`](dist/) contains the site, lesson content, styles, audio and illustrations. HTML provides the structure, CSS handles the layout and JavaScript powers the lessons and interactions.
- [`worker/assistant.mjs`](worker/assistant.mjs) connects the live study assistant to Google Gemma 4 through Cloudflare Workers AI.
- [`wrangler.jsonc`](wrangler.jsonc) defines the Worker and its runtime bindings.

To try a local copy, open [`dist/index.html`](dist/index.html) in a browser. The local assistant uses the lesson material to answer questions.

## Deployment and credentials

Cloudflare serves the live site and gives the Worker access to Workers AI through its server-side `AI` binding. The repository includes the public model name and binding configuration.

Production deployment is managed separately in Cloudflare. This repository has no deployment workflow. Editing a copy of these files has no effect on the live site.

## AI request limits

The public `POST /api/ai` endpoint accepts a work ID and a question of up to 160 characters. The JSON body is limited to 1,024 bytes.

- **Per IP.** Cloudflare's Rate Limiting binding is configured for 40 requests per 60 seconds per IP address. Students on the same school network may share that allowance. Cloudflare applies this limit approximately at each of its locations. When the limit is reached, the endpoint returns `429` with `Retry-After: 60`.
- **Daily budget.** A SQLite-backed Durable Object tracks a single budget across all IP addresses. Before each Gemma call, the Worker reserves a conservative estimate based on the input and the maximum output. The daily cap is 7,000 estimated neurons, which leaves headroom within the 10,000-neuron Workers AI Free allowance. The budget resets at midnight UTC. When a request would exceed the remaining budget, the endpoint returns `429` with a `Retry-After` value for the time until reset.
- **Lesson fallback.** If either limit is reached or the AI service is unavailable, the chat answers using the selected work's built-in lesson material.

[Cloudflare Rate Limiting documentation](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) · [Workers AI pricing and free allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/)

Run the Worker tests locally with `node --test worker/assistant.test.mjs`.
