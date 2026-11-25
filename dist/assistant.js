"use strict";

const StudyHelper = (() => {
  const examples = {
    idea: ["негізгі ойы қандай", "басты идеясы не", "шығарма неге үйретеді", "қандай тәрбие береді", "идея", "мағынасы сабақ"],
    summary: ["қысқаша мазмұны", "шығарма не туралы", "оқиға қалай аяқталады", "не болды", "оқиғаны айтып бер", "сюжет", "шығарма қалай басталады"],
    author: ["авторы кім", "кім жазған", "жазушы қай жерде туған", "ақын туралы мәлімет", "автор өмірбаяны", "жазушы кім", "кім шығарды"],
    cast: ["кейіпкерлері кімдер", "басты кейіпкер кім", "кейіпкерлер ерекшелігі", "образдары", "басты тұлғалар"],
    structure: ["неше тарау бар", "неше бөлімнен тұрады", "шығарма құрылымы қандай", "оқиға желісі кезеңдері", "неше бөлік", "жинақтың бөлімдері"],
    quote: ["цитата", "дәйексөз", "мәтіннен үзінді", "нақты сөздерін келтір"],
    discuss: ["талқылау сұрағы", "мұғалімге тапсырма", "сыныпта не талқылаймыз", "топқа тапсырма", "шығармашылық сұрақ"],
    audio: ["аудионы қалай тыңдаймын", "монологты тыңдау", "дауыстау", "комиксті қайдан көремін", "комикс"]
  };

  const commonWords = new Set(["кім", "не", "қандай", "қалай", "бұл", "және", "туралы", "болды", "бар", "шығарма", "шығарманың", "деп", "еді", "мен", "бер", "айт", "деген", "қай"]);
  const spellings = new Map([["қожа", "қожа"], ["кожа", "қожа"], ["кали", "қали"], ["актан", "ақтан"]]);

  function tokens(value) {
    return (value.toLocaleLowerCase("kk").normalize("NFC").match(/[\p{L}\d]+/gu) ?? [])
      .map(word => spellings.get(word) ?? word);
  }

  function features(value) {
    const result = new Set();
    for (const token of tokens(value)) {
      if (commonWords.has(token)) continue;
      result.add(token);
      for (let offset = 0; offset + 3 <= token.length; offset += 1) {
        result.add("#" + token.slice(offset, offset + 3));
      }
    }
    return result;
  }

  function index(entries) {
    const rows = entries.map(entry => ({ ...entry, features: features(entry.example) }));
    const frequencies = new Map();
    for (const row of rows) {
      for (const feature of row.features) frequencies.set(feature, (frequencies.get(feature) ?? 0) + 1);
    }
    const weight = feature => Math.log1p(rows.length / (1 + (frequencies.get(feature) ?? 0)));
    const norm = parts => Math.sqrt([...parts].reduce((sum, feature) => sum + weight(feature) ** 2, 0));
    const indexed = rows.map(row => ({ ...row, norm: norm(row.features) }));
    return question => {
      const queryFeatures = features(question);
      const queryNorm = norm(queryFeatures);
      if (queryNorm === 0) return null;
      let best = null;
      for (const row of indexed) {
        if (!row.norm) continue;
        let overlap = 0;
        for (const feature of queryFeatures) {
          if (row.features.has(feature)) overlap += weight(feature) ** 2;
        }
        const score = overlap / (queryNorm * row.norm);
        if (score > (best?.score ?? 0)) best = { ...row, score };
      }
      return best;
    };
  }

  const findIntent = index(Object.entries(examples).flatMap(([intent, phrases]) => phrases.map(example => ({ intent, example }))));
  const findFacts = new WeakMap();
  const sections = {
    idea: ["Негізгі ой", "mazmun"],
    summary: ["Қысқаша мазмұны", "mazmun"],
    author: ["Автор туралы", "author"],
    cast: ["Кейіпкерлер", "keipker"],
    structure: ["Оқиға желісі", "mazmun"],
    quote: ["Негізгі дәйексөздер"],
    discuss: ["Талқылауға сұрақ", "talqylau"],
    audio: ["Аудиомонолог", "audio"]
  };

  function matchCharacter(work, question) {
    const words = tokens(question);
    const character = work.characters.find(([name]) => {
      const [first] = tokens(name);
      return first?.length >= 4 && words.some(word => word.startsWith(first));
    });
    if (!character || /\b\d+\b/.test(question)) return null;
    const asksAboutCharacter = /кім|мінез|ерекшел|қандай адам|қандай бала|сипатта/i.test(question);
    return asksAboutCharacter ? character : null;
  }

  function answer(work, author, question, preset) {
    const responses = {
      idea: work.idea,
      summary: work.summary,
      author: author.name + ". " + (work.authorBio ?? author.bio),
      cast: work.characters.map(([name, trait]) => name + " — " + trait.toLocaleLowerCase("kk")).join(". ") + ".",
      structure: [work.chapters, ...work.steps.map(([label, detail]) => label + " — " + detail)].filter(Boolean).join(" "),
      quote: work.quotes?.map(([line]) => "«" + line + "»").join(" ") ?? "Шығармадағы негізгі ойды қарап көр.",
      discuss: work.ask,
      audio: "Аудиомонолог бөлімін ашып, ойнату түймесін бас. Комиксті тесттің алдында көре аласың."
    };
    if (!findFacts.has(work)) {
      findFacts.set(work, index(work.quiz.map(([example, choices, correct, detail]) => ({
        example,
        text: choices[correct] + ". " + detail
      }))));
    }
    const character = preset ? null : matchCharacter(work, question);
    const intent = preset ? { intent: preset, score: 1 } : findIntent(question);
    const fact = preset ? null : findFacts.get(work)(question);
    if (fact?.score >= 0.48 && fact.score > (intent?.score ?? 0) + 0.08) {
      return { title: "Шығарма бойынша", text: fact.text, section: "mazmun" };
    }
    if (character && (!intent || intent.intent === "cast" || intent.score < 0.58)) {
      return { title: character[0], text: character[1] + ". " + character[2], section: "keipker" };
    }
    if (intent?.score >= 0.3) {
      const [title, section] = sections[intent.intent];
      return { title, section, text: responses[intent.intent] };
    }
    return {
      title: "Сұрақты нақтылап көр",
      text: "Мен осы шығарма бойынша көмектесемін. Авторын, негізгі ойын немесе кейіпкердің мінезін сұрап көр."
    };
  }

  return { answer };
})();
