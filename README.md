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

Cloudflare serves the live site and gives the Worker access to Workers AI through its server-side `AI` binding. The repository includes the public model name and binding configuration. The public chat route accepts a work ID and a question. It is subject to Workers AI usage limits.

Production deployment is managed separately in Cloudflare. This repository has no deployment workflow. Editing a copy of these files has no effect on the live site.
