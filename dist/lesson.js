"use strict";

const lessonSteps = [
  { id: "author", label: "Автор туралы", next: "mazmun" },
  { id: "mazmun", label: "Қысқаша мазмұны", next: "keipker" },
  { id: "keipker", label: "Кейіпкерлер", next: "audio" },
  { id: "audio", label: "Аудиомонолог", next: "komiks" },
  { id: "komiks", label: "Комикс", next: "test" },
  { id: "test", label: "Шағын тест", next: null }
];

const lessonContinueLabels = {
  mazmun: "Мазмұнды оқу",
  keipker: "Кейіпкерлерді көру",
  audio: "Аудионы тыңдау",
  komiks: "Комикске өту"
};

const lessonAudioTitles = {
  matin: "Тыңдалым мәтіні",
  suraq: "Сұрақтар",
  tapsyrma: "Тапсырма"
};

// Attempts belong to a work, so a visit to another step preserves the active question.
const lessonAttempts = new Map();

function lessonDisclosure(label, content) {
  return `<details class="lesson-details">
    <summary><span class="lesson-toggle-icon">${icon("book")}</span><span>${safe(label)}</span>${icon("chevronRight")}</summary>
    <div class="lesson-details-body">${content}</div>
  </details>`;
}

function lessonAuthor(work, id) {
  const author = authors[work.author];
  const isFolk = work.author === "folk";
  const image = isFolk ? "folk-" + id : "author-" + author.photo;
  const source = work.authorSource ?? author.source;
  const [dates, role] = author.note.split(" · ");
  const credit = isFolk ? "Қазақ халқының көркем бейнесі" : author.art;
  return `<div class="lesson-author">
    <figure class="lesson-portrait">
      <img src="./media/${safe(image)}.webp" alt="" width="360" height="450">
      ${credit ? `<figcaption>${safe(credit)}</figcaption>` : ""}
    </figure>
    <div class="lesson-author-name">
      <h2>${safe(author.name)}</h2>
      <div class="lesson-author-meta">
        <span>${icon(role ? "calendar" : "book")} ${safe(dates)}</span>
        ${role ? `<span>${icon("pen")} ${safe(role)}</span>` : ""}
      </div>
    </div>
    <p class="lesson-author-bio">${safe(work.authorBio ?? author.bio)}</p>
    ${source ? `<div class="lesson-author-source">${icon("book")}${linkToSource(source)}${icon("chevronRight")}</div>` : ""}
  </div>`;
}

function lessonSummary(work, id) {
  const story = `${work.chapters ? `<p class="muted lesson-chapters">${safe(work.chapters)}</p>` : ""}
    <ol class="lesson-story">
      ${work.steps.map(([label, detail]) => `<li><strong>${safe(label)}</strong><p>${safe(detail)}</p></li>`).join("")}
    </ol>`;
  return `<div class="lesson-reading">
    <div class="lesson-summary">
      <img class="lesson-summary-art" src="./media/audio-${safe(id)}.webp" alt="" width="420" height="420">
      <div class="lesson-summary-copy">
        <p class="lesson-genre">${icon("pen")} ${safe(work.genre)}</p>
        <p class="lesson-reading-text">${safe(work.summary)}</p>
      </div>
    </div>
    <div class="lesson-idea">
      <div class="lesson-idea-icon">${icon("idea")}</div>
      <div><h2>Негізгі ой</h2><p>${safe(work.idea)}</p></div>
    </div>
    ${lessonDisclosure("Оқиға желісі", story)}
  </div>`;
}

function lessonDeck(cards, labels) {
  const total = cards.length;
  const content = `<div class="lesson-deck" data-lesson-deck>
    <div data-deck-card aria-live="polite" aria-atomic="true">${cards[0]}</div>
    ${total > 1 ? `<div class="lesson-deck-nav" role="group" aria-label="${labels.group}">
      <button class="icon-button" type="button" data-deck-prev aria-label="${labels.previous}" disabled>${icon("chevronLeft")}</button>
      <span class="lesson-deck-count" data-deck-count aria-live="polite">1 / ${total}</span>
      <button class="icon-button" type="button" data-deck-next aria-label="${labels.next}">${icon("chevronRight")}</button>
    </div>` : ""}
  </div>`;

  function mount(root) {
    if (total < 2) return;
    const deck = root.querySelector("[data-lesson-deck]");
    const card = deck.querySelector("[data-deck-card]");
    const count = deck.querySelector("[data-deck-count]");
    const previous = deck.querySelector("[data-deck-prev]");
    const next = deck.querySelector("[data-deck-next]");
    let index = 0;

    function shift(offset) {
      const focused = document.activeElement;
      index += offset;
      card.innerHTML = cards[index];
      count.textContent = `${index + 1} / ${total}`;
      previous.disabled = index === 0;
      next.disabled = index === total - 1;
      if (focused === previous && previous.disabled) next.focus({ preventScroll: true });
      if (focused === next && next.disabled) previous.focus({ preventScroll: true });
    }

    previous.addEventListener("click", () => shift(-1));
    next.addEventListener("click", () => shift(1));
  }

  return { content, mount };
}

function lessonCharacters(work) {
  const cards = work.characters.map(([name, trait, detail]) => `<article class="lesson-character">
    <h2>${safe(name)}</h2>
    <p class="lesson-trait">${safe(trait)}</p>
    <p class="lesson-character-detail">${safe(detail)}</p>
  </article>`);
  return lessonDeck(cards, {
    group: "Кейіпкерлерді ауыстыру",
    previous: "Алдыңғы кейіпкер",
    next: "Келесі кейіпкер"
  });
}

function comicFrames(id, work) {
  const square = work.author === "folk";
  const width = square ? 600 : 960;
  const height = square ? 600 : 480;
  return work.steps.map(([label, detail], index) => `<figure class="lesson-comic-panel">
    <img src="./media/panel-${safe(id)}-${index + 1}.webp" alt="" width="${width}" height="${height}" decoding="async"${index ? ' loading="lazy"' : ""}>
    <figcaption><strong>${safe(label)}</strong><p>${safe(detail)}</p></figcaption>
  </figure>`);
}

function lessonComic(publisher, id, work) {
  const viewerPath = workPath(publisher, id, "komiks", "korset");
  const deck = lessonDeck(comicFrames(id, work), {
    group: "Кадрларды ауыстыру",
    previous: "Алдыңғы кадр",
    next: "Келесі кадр"
  });
  return {
    content: `<div class="lesson-comic">
      ${deck.content}
      <a class="button button--outline lesson-comic-full" href="${safe(viewerPath)}">${icon("frame")} Толық комиксті көру</a>
    </div>`,
    mount: deck.mount
  };
}

function lessonComicViewer(id, work) {
  const content = `<div class="lesson-comic-viewer">
    <div class="lesson-comic-tools">
      <button type="button" class="button button--outline" data-comic-zoom aria-pressed="false" aria-controls="lesson-comic-viewport">
        ${icon("magnify")} Үлкейту
      </button>
      <p class="muted" data-comic-zoom-hint hidden>Үлкейтілген суретті жан-жаққа сырғыт.</p>
    </div>
    <div id="lesson-comic-viewport" class="lesson-comic-viewport" role="region" aria-label="Комикс кадрлары" tabindex="0">
      <ol class="lesson-comic-frames">
        ${comicFrames(id, work).map(frame => `<li>${frame}</li>`).join("")}
      </ol>
    </div>
  </div>`;

  function mount(root) {
    const zoom = root.querySelector("[data-comic-zoom]");
    const hint = root.querySelector("[data-comic-zoom-hint]");
    const viewport = root.querySelector("#lesson-comic-viewport");
    zoom.addEventListener("click", () => {
      const enlarged = viewport.classList.toggle("is-zoomed");
      zoom.setAttribute("aria-pressed", enlarged);
      hint.hidden = !enlarged;
      viewport.scrollTo(0, 0);
    });
  }

  return { content, mount };
}

function lessonQuiz(publisher, id, work) {
  const total = work.quiz.length;
  let attempt = lessonAttempts.get(id);
  function startAttempt() {
    attempt = { index: 0, selection: null, checked: false, score: 0 };
    lessonAttempts.set(id, attempt);
  }
  if (!attempt) startAttempt();

  function bestResult() {
    const previous = getProgress(id);
    return previous?.done ? `<p class="lesson-quiz-record">Ең жақсы нәтиже — ${Number(previous.best) || 0} / ${total}</p>` : "";
  }

  function quizBody() {
    if (attempt.index === total) {
      return `<div class="lesson-quiz-result">
        <h2 tabindex="-1" data-quiz-focus>Тест аяқталды</h2>
        <p class="lesson-quiz-score">Дұрыс жауаптар — ${attempt.score} / ${total}</p>
        ${bestResult()}
        <div class="step-actions lesson-step-actions">
          <a class="button button--primary" href="${safe(catalogPath(publisher))}">Шығармаларға оралу</a>
          <button class="button button--outline" type="button" data-quiz-start>Қайта тапсыру</button>
        </div>
      </div>`;
    }

    const { index, selection, checked } = attempt;
    const [prompt, options, correct, reason] = work.quiz[index];
    const right = selection === correct;
    const feedback = right ? "Дұрыс! " : `Дұрыс жауап — ${options[correct]}. `;
    return `<div class="lesson-quiz-question">
      <div class="lesson-quiz-status">
        <p class="lesson-quiz-count">${index + 1} / ${total} сұрақ</p>
        <div class="lesson-quiz-dots" aria-hidden="true">
          ${work.quiz.map((_, position) => `<span class="${position <= index ? "is-current" : ""}"></span>`).join("")}
        </div>
      </div>
      <form class="lesson-quiz-form">
        <div class="lesson-quiz-panel">
        <fieldset${checked ? " disabled" : ""}>
          <legend tabindex="-1"${checked ? "" : " data-quiz-focus"}><span class="lesson-quiz-symbol">${icon("book")}</span> ${safe(prompt)}</legend>
          <div class="lesson-quiz-options">
            ${options.map((option, optionIndex) => {
              let className = "lesson-option";
              if (checked && optionIndex === correct) className += " is-correct";
              else if (checked && optionIndex === selection) className += " is-incorrect";
              return `<label class="${className}">
                <input type="radio" name="answer" value="${optionIndex}" required${optionIndex === selection ? " checked" : ""}>
                <span>${safe(option)}</span>
              </label>`;
            }).join("")}
          </div>
        </fieldset>
        </div>
        ${checked
          ? `<p class="lesson-quiz-feedback" tabindex="-1" data-quiz-focus>${safe(feedback + reason)}</p>
            <button class="button button--primary" type="button" data-quiz-next>${index + 1 === total ? "Нәтижені көру" : "Келесі сұрақ"}</button>`
          : `<button class="button button--primary" type="submit">${icon("check")} Тексеру</button>`}
      </form>
      ${index === 0 && !checked ? bestResult() : ""}
    </div>`;
  }

  function mount(root) {
    const quiz = root.querySelector("[data-lesson-quiz]");

    function update() {
      quiz.innerHTML = quizBody();
      quiz.querySelector("[data-quiz-focus]")?.focus();
    }

    quiz.addEventListener("click", event => {
      if (event.target.closest("[data-quiz-start]")) {
        startAttempt();
        update();
      } else if (event.target.closest("[data-quiz-next]") && attempt?.checked) {
        attempt.index += 1;
        attempt.checked = false;
        attempt.selection = null;
        if (attempt.index === total) recordProgress(id, attempt.score);
        update();
      }
    });

    quiz.addEventListener("change", event => {
      if (!attempt?.checked && event.target.matches("input[name=answer]")) {
        attempt.selection = Number(event.target.value);
      }
    });

    quiz.addEventListener("submit", event => {
      event.preventDefault();
      if (!attempt || attempt.checked) return;
      const selection = new FormData(event.target).get("answer");
      if (selection === null) return;
      attempt.selection = Number(selection);
      attempt.checked = true;
      if (attempt.selection === work.quiz[attempt.index][2]) attempt.score += 1;
      update();
    });
  }

  return { content: `<div data-lesson-quiz>${quizBody()}</div>`, mount };
}

function renderLesson({ publisher, id, step, extra, params }) {
  const work = works[id];
  const index = lessonSteps.findIndex(item => item.id === step);
  const active = lessonSteps[index];
  const previous = lessonSteps[index - 1];
  let back = previous ? workPath(publisher, id, previous.id) : catalogPath(publisher);
  let heading = active.label;
  let className = "lesson-flow";
  let content = "";
  let mount;
  let subpage = false;

  switch (step) {
    case "author":
      content = lessonAuthor(work, id);
      break;
    case "mazmun":
      content = lessonSummary(work, id);
      break;
    case "keipker":
      if (work.group === "verse") heading = "Кейіпкерлер мен бейнелер";
      ({ content, mount } = lessonCharacters(work));
      break;
    case "audio": {
      if (Object.hasOwn(lessonAudioTitles, extra)) {
        subpage = true;
        heading = lessonAudioTitles[extra];
        const voice = params.get("dauys");
        const query = voice ? "?" + new URLSearchParams({ dauys: voice }) : "";
        back = workPath(publisher, id, "audio") + query;
      } else {
        className += " flow--audio";
      }
      ({ content, mount } = renderAudioChapter({ publisher, id, work, extra, params }));
      break;
    }
    case "komiks":
      if (extra === "korset") {
        subpage = true;
        className += " flow--wide lesson-flow--viewer";
        heading = "Комиксті көру";
        back = workPath(publisher, id, "komiks");
        ({ content, mount } = lessonComicViewer(id, work));
      } else {
        ({ content, mount } = lessonComic(publisher, id, work));
      }
      break;
    case "test":
      ({ content, mount } = lessonQuiz(publisher, id, work));
      break;
  }

  const total = lessonSteps.length;
  const helperLink = step === "mazmun" || step === "keipker"
    ? `<a class="button button--outline lesson-help" href="${safe(workPath(publisher, id, "komekshi"))}?kadam=${step}">${icon("question")} Көмекшіден сұрау</a>`
    : "";
  const next = !subpage && active.next ? workPath(publisher, id, active.next) : undefined;
  const nextIcon = { author: "book", mazmun: "book", keipker: "headphones", audio: "frame", komiks: "chevronRight" }[step];
  const stepActions = next ? `<div class="step-actions lesson-step-actions${step === "komiks" ? " lesson-step-actions--comic" : ""}">
    ${step === "komiks" ? `<a class="button button--outline" href="${safe(back)}">${icon("chevronLeft")} Алдыңғы</a>` : ""}
    <a class="button button--primary" href="${safe(next)}">
      ${step === "komiks" ? "Келесі" : icon(nextIcon) + " " + lessonContinueLabels[active.next]}
      ${step === "komiks" ? icon(nextIcon) : ""}
    </a>
    ${helperLink}
  </div>` : "";

  return {
    content: `<div class="lesson-page lesson-page--${step}${subpage ? " lesson-page--subpage" : ""}">
      <header class="page-head lesson-head">
        <div class="lesson-context">
          <span class="lesson-work-name">${safe(work.title)}</span>
          <span class="lesson-step-count">${index + 1} / ${total} қадам</span>
        </div>
        <progress class="lesson-progress" max="${total}" value="${index + 1}" aria-label="Сабақ барысы"></progress>
        <h1>${step === "komiks" || step === "test" ? `<span class="lesson-head-icon">${icon(step === "komiks" ? "frame" : "quiz")}</span>` : ""}${heading}</h1>
        <div class="ornament-rule lesson-rule" aria-hidden="true"></div>
      </header>
      ${content}
      ${stepActions}
    </div>`,
    back,
    workId: id,
    title: `${heading} · ${work.title}`,
    mount,
    className
  };
}
