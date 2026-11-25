"use strict";

const supportHelperPresets = [
  ["idea", "Негізгі ойы қандай?"],
  ["cast", "Кейіпкерлері кімдер?"],
  ["discuss", "Талқылау сұрағы"]
];
const supportHelperSteps = new Set([
  "author", "mazmun", "keipker", "audio", "audio/matin", "audio/suraq", "audio/tapsyrma",
  "komiks", "komiks/korset", "test"
]);
const supportChats = new Map();
const supportChatLimit = 8;

function supportChoice(href, label) {
  return `<li><a href="${href}"><span>${safe(label)}</span>${icon("chevronRight")}</a></li>`;
}

function supportPrintButton(primary = false) {
  return `<button class="${primary ? "button button--primary" : "text-link"}" type="button" data-print-sheet>${icon("print")} Басып шығару</button>`;
}

function mountSupportPrint(main) {
  main.querySelector("[data-print-sheet]").addEventListener("click", () => window.print());
}

function renderTeacher({ publisher, id, page } = {}) {
  if (!publisher) {
    return {
      title: "Мұғалімге",
      back: "#/",
      className: "page--support",
      content: `<section class="support-flow">
        <header class="page-head"><h1>Мұғалімге</h1><p class="muted">Баспаны таңдаңыз.</p></header>
        <ul class="support-choices">${publishers.map(item => supportChoice(teacherPath(item), item.name)).join("")}</ul>
      </section>`
    };
  }
  if (!publisher.works.includes(id)) {
    return {
      title: "Шығарманы таңдаңыз",
      back: teacherPath(),
      className: "page--support",
      content: `<section class="support-flow">
        <header class="page-head"><h1>Шығарманы таңдаңыз</h1><p class="muted">${safe(publisher.name)}</p></header>
        <ul class="support-choices">${publisher.works.map(key => supportChoice(teacherPath(publisher, key), works[key].title)).join("")}</ul>
      </section>`
    };
  }

  const work = works[id];
  const author = authors[work.author];
  const isTest = page === "test";
  const title = isTest ? "Сыныпқа арналған тест" : "Сабақ жоспары";
  return {
    title: `${title} · ${work.title}`,
    back: isTest ? teacherPath(publisher, id) : teacherPath(publisher),
    className: "page--support page--teacher-print",
    mount: mountSupportPrint,
    content: `<article class="support-flow support-sheet">
      <header class="page-head">
        <h1>${title}</h1>
        <p class="support-work-name">${safe(work.title)}</p>
        <p class="muted">${safe(author.name)} · ${safe(publisher.name)}</p>
      </header>
      ${isTest ? supportWorksheet(work) : supportPlan(publisher, id, work)}
    </article>`
  };
}

function supportPlan(publisher, id, work) {
  return `<p><strong>Сабақ мақсаты.</strong> Шығарманың негізгі ойын өз сөзімен айтып, кейіпкердің бір ісін мысалмен түсіндіру.</p>
    <ol class="support-plan">
      <li><strong>Қызығушылық ояту</strong><span class="support-duration">3 минут</span>
        <p>«${safe(work.theme)}» тақырыбы бойынша бір сұрақ қойып, оқушылардың жауабын тыңдаңыз.</p></li>
      <li><strong>Талқылау</strong><span class="support-duration">7 минут</span>
        <p>Сыныппен комиксті көріп, аудионы тыңдаңыз. Сұрақты жұпта талқылауды ұсыныңыз.</p>
        <p>${safe(work.ask)}</p></li>
      <li><strong>Білімді тексеру</strong><span class="support-duration">5 минут</span>
        <p>Тестті беріңіз. Оқушылардан бір жауабын шығармадағы оқиғамен дәлелдеуін сұраңыз.</p></li>
    </ol>
    <div class="step-actions support-controls">
      <a class="button button--primary" href="${teacherPath(publisher, id, "test")}">Сыныпқа арналған тест ${icon("chevronRight")}</a>
    </div>
    <div class="quiet-actions support-controls">
      ${supportPrintButton()}
      <a class="text-link" href="${workPath(publisher, id, "author")}">Сабақты ашу</a>
    </div>`;
}

function supportWorksheet(work) {
  return `<ol class="support-worksheet">${work.quiz.map(([prompt, choices]) =>
    `<li><strong>${safe(prompt)}</strong><ol type="A">${choices.map(choice => `<li>${safe(choice)}</li>`).join("")}</ol></li>`
  ).join("")}</ol>
    <details class="support-disclosure support-answer-key">
      <summary><span>Мұғалімге арналған жауаптар</span>${icon("chevronRight")}</summary>
      <ol>${work.quiz.map(([, choices, correct, detail]) =>
        `<li><strong>${safe(choices[correct])}.</strong> ${safe(detail)}</li>`
      ).join("")}</ol>
    </details>
    <div class="step-actions support-controls">${supportPrintButton(true)}</div>`;
}

function renderHelper({ publisher, id, params }) {
  const work = works[id];
  const requestedStep = params?.get("kadam");
  const [step, extra] = (supportHelperSteps.has(requestedStep) ? requestedStep : "author").split("/");
  const thread = supportChats.get(id) ?? [];
  supportChats.set(id, thread);

  function assistantMessage({ title, text, section, source }) {
    const [chapter, subpage] = section === "talqylau" ? ["audio", "tapsyrma"] : [section];
    const href = chapter ? workPath(publisher, id, chapter, subpage) : "";
    return `<div class="support-chat-reply">
      <span class="support-chat-avatar" aria-hidden="true">${icon("book")}</span>
      <div class="support-chat-bubble">
        <span class="sr-only">Көмекші</span>
        ${title ? `<strong>${safe(title)}</strong>` : ""}
        <p>${safe(text)}</p>
        ${href ? `<a class="text-link" href="${safe(href)}">Сабақтан қарау</a>` : ""}
        ${source ? `<small class="support-chat-source">${safe(source)}</small>` : ""}
      </div>
    </div>`;
  }

  function userMessage(question) {
    return `<div class="support-chat-bubble support-chat-user"><span class="sr-only">Сен</span><p>${safe(question)}</p></div>`;
  }

  return {
    title: "Көмекші",
    back: workPath(publisher, id, step, extra),
    className: "page--support page--chat",
    content: `<section class="support-flow support-chat" aria-labelledby="chat-title">
      <header class="support-chat-header">
        <img src="./media/cover-${safe(id)}.webp" alt="" width="62" height="62">
        <div>
          <h1 id="chat-title">Көмекші</h1>
          <p>${safe(work.title)}</p>
        </div>
      </header>
      <div class="support-chat-log" data-chat-log role="log" aria-label="Әңгіме" tabindex="0">
        ${assistantMessage({ text: "Сәлем! Бұл шығарма туралы не білгің келеді?" })}
        ${thread.map(({ question, answer }) => userMessage(question) + assistantMessage(answer)).join("")}
      </div>
      <p class="support-chat-pending" data-chat-pending role="status" hidden></p>
      <div class="support-chat-compose">
        <ul class="support-chat-presets" aria-label="Дайын сұрақтар">
          ${supportHelperPresets.map(([intent, label]) =>
            `<li><button type="button" data-preset="${intent}">${safe(label)}</button></li>`
          ).join("")}
        </ul>
        <form class="support-helper-form">
          <label class="sr-only" for="support-question">Шығарма туралы сұрағың</label>
          <input id="support-question" name="question" type="text" placeholder="Сұрағыңды жаз" required maxlength="160" autocomplete="off" enterkeyhint="send">
          <button class="button button--primary" type="submit">Жіберу</button>
        </form>
      </div>
    </section>`,
    mount(main) {
      const form = main.querySelector(".support-helper-form");
      const input = form.querySelector("input");
      const presets = main.querySelector(".support-chat-presets");
      const controls = main.querySelectorAll(".support-helper-form button, [data-preset]");
      const log = main.querySelector("[data-chat-log]");
      const pending = main.querySelector("[data-chat-pending]");
      let request;
      let departed = false;
      log.scrollTop = log.scrollHeight;

      async function showAnswer(question, preset) {
        if (request) return;
        const fallback = StudyHelper.answer(work, authors[work.author], question, preset);
        const entry = { question, answer: fallback };
        thread.push(entry);
        if (thread.length > supportChatLimit) {
          thread.shift();
          log.children[1].remove();
          log.children[1].remove();
        }
        log.insertAdjacentHTML("beforeend", userMessage(question));
        log.scrollTop = log.scrollHeight;

        if (!preset && ADEBI_CHAT_ENDPOINT) {
          entry.answer = { ...fallback, source: "Оқу материалы" };
          const controller = new AbortController();
          request = controller;
          const timeout = setTimeout(() => controller.abort(), 10000);
          for (const control of controls) control.disabled = true;
          pending.hidden = false;
          pending.textContent = "Жауап дайындалып жатыр…";
          try {
            const response = await fetch(ADEBI_CHAT_ENDPOINT, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ workId: id, question }),
              signal: controller.signal
            });
            if (response.ok) {
              const result = await response.json();
              const answer = typeof result.text === "string" ? result.text.trim() : "";
              if (!departed && answer && answer.length <= 1400) entry.answer = { text: answer, source: "Gemma 4 · ЖИ жауабы" };
            }
          } catch {
            // The lesson answer is available offline or when the AI service is busy.
          } finally {
            clearTimeout(timeout);
            request = undefined;
          }
          if (departed) return;
          pending.hidden = true;
          pending.textContent = "";
          for (const control of controls) control.disabled = false;
        }
        log.insertAdjacentHTML("beforeend", assistantMessage(entry.answer));
        log.scrollTop = log.scrollHeight;
      }

      presets.addEventListener("click", event => {
        const button = event.target.closest("[data-preset]");
        if (button) showAnswer(button.textContent.trim(), button.dataset.preset);
      });
      input.addEventListener("input", () => input.setCustomValidity(""));
      form.addEventListener("submit", event => {
        event.preventDefault();
        const question = input.value.trim();
        if (question && !request) {
          input.value = "";
          showAnswer(question);
        } else if (!question) {
          input.setCustomValidity("Сұрағыңды жаз.");
          input.reportValidity();
        }
      });
      return () => {
        departed = true;
        request?.abort();
      };
    }
  };
}

function renderSources({ params } = {}) {
  const publisher = publishers.find(item => item.id === params?.get("baspa"));
  const bookList = `<ul class="support-source-list">${publishers.map(item =>
    `<li><strong>${safe(item.name)}</strong><p>${safe(item.edition)}</p>${linkToSource(item.source)}</li>`
  ).join("")}</ul>`;
  const credits = [
    ["Оқулықтар", bookList],
    ["Оқу материалдары", "<p>Сабақта оқулықтар мен жобаға берілген Word және PDF материалдарындағы өмірбаяндар пайдаланылды. Қысқаша мазмұн мен тест оқуға бейімделді.</p>"],
    ["Иллюстрация және дыбыс", `<p>Комикстің үш кадры мен аудиокөрініс әр шығарманың оқиғасына негізделген. Автор туралы дереккөздер сабақта көрсетілген.</p>
      <p>Монологтар мен Қожа және Жанардың көркем диалогы шығарма желісі бойынша жазылды. Кейіпкерлерді дыбыстауға ISSAI KazakhTTS және Piper дауыстары қолданылды.</p>
      ${linkToSource(["Дауыс моделі · CC BY 4.0", "https://huggingface.co/rhasspy/piper-voices/blob/main/kk/kk_KZ/issai/high/MODEL_CARD"])}
      ${linkToSource(["Phosphor белгішелері · MIT", "https://github.com/phosphor-icons/core"])}`],
    ["Көмекші және тест", ADEBI_CHAT_ENDPOINT
      ? "<p>Көмекші осы шығарманың оқу материалын пайдаланады. Жазған сұрағың ЖИ қызметіне жауап алу үшін жіберіледі. Тест нәтижесі осы браузерде сақталады.</p>"
      : "<p>Көмекші сұрақты осы сайттағы оқу материалымен салыстырады. Сұрақтар құрылғыда өңделеді. Тест нәтижесі осы браузерде сақталады.</p>"]
  ];
  return {
    title: "Дереккөздер",
    back: publisher ? catalogPath(publisher) : "#/",
    className: "page--support",
    content: `<section class="support-flow">
      <header class="page-head"><h1>Дереккөздер</h1></header>
      <div class="support-sources">${credits.map(([label, content]) => `
        <details class="support-disclosure" name="support-bibliography">
          <summary><span>${label}</span>${icon("chevronRight")}</summary>
          <div class="support-source-body">${content}</div>
        </details>`).join("")}
      </div>
    </section>`
  };
}
