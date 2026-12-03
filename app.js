"use strict";

/* ---------- Sprachen (nur Deutsch, Englisch, Französisch) ---------- */

const LANGS = {
  en: { name: "Englisch", flag: "🇬🇧", code: "en-US" },
  fr: { name: "Französisch", flag: "🇫🇷", code: "fr-FR" },
  de: { name: "Deutsch", flag: "🇩🇪", code: "de-DE" },
};

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

const LEVEL_HINTS = {
  A1: "Antworten bleiben kurz und einfach.",
  A2: "Einfache Sätze mit häufigen Wörtern.",
  B1: "Zusammenhängende Sätze zu Alltagsthemen.",
  B2: "Flüssiger Austausch mit Detailfragen.",
  C1: "Nuancierte Gespräche und Ausdrucksweisen.",
};

/* ---------- Gesprächsleitfaden pro Sprache ---------- */

const CONVO = {
  en: {
    stages: [
      { question: "Hello! I'm your Frazingo tutor. What's your name?" },
      { question: "Nice to meet you, {name}! How are you today?" },
      { question: "{moodAck} What do you like to do in your free time?" },
    ],
    nameRe: /(?:my name is|i am|i'm|call me)\s+([a-z]+)/i,
    mood: {
      positive: ["good", "fine", "great", "ok", "okay", "well", "happy", "tired but good"],
      negative: ["bad", "sad", "not good", "terrible", "awful", "angry"],
      ackPos: ["I'm glad to hear that!", "That's great to hear!"],
      ackNeg: ["Sorry to hear that!", "I hope it gets better soon."],
    },
    acks: ["Nice!", "I see.", "That sounds good.", "Interesting!", "Great!", "Really?", "Cool!"],
    defaultFollowups: [
      "Tell me more!",
      "Can you say more about that?",
      "Why do you think that?",
      "And what happened next?",
      "How do you feel about it?",
    ],
  },
  fr: {
    stages: [
      { question: "Bonjour ! Je suis ton tuteur Frazingo. Comment tu t'appelles ?" },
      { question: "Enchanté, {name} ! Comment ça va aujourd'hui ?" },
      { question: "{moodAck} Qu'est-ce que tu aimes faire pendant ton temps libre ?" },
    ],
    nameRe: /(?:je m'appelle|je suis|moi c'est)\s+([a-zà-ÿ]+)/i,
    mood: {
      positive: ["bien", "ça va", "tres bien", "très bien", "super", "bien merci"],
      negative: ["mal", "pas bien", "fatigué", "fatiguee", "fatiguée", "triste"],
      ackPos: ["Je suis content de l'entendre !", "Super !"],
      ackNeg: ["Désolé de l'entendre !", "J'espère que ça ira bientôt mieux."],
    },
    acks: ["Bien !", "Je vois.", "Ça a l'air bien.", "Intéressant !", "Super !", "Vraiment ?", "Ah bon ?"],
    defaultFollowups: [
      "Raconte-moi encore !",
      "Tu peux en dire plus ?",
      "Pourquoi penses-tu cela ?",
      "Et ensuite ?",
      "Comment tu le vis ?",
    ],
  },
  de: {
    stages: [
      { question: "Hallo! Ich bin dein Frazingo-Tutor. Wie heißt du?" },
      { question: "Freut mich, {name}! Wie geht es dir heute?" },
      { question: "{moodAck} Was machst du gerne in deiner Freizeit?" },
    ],
    nameRe: /(?:ich heiße|ich heisse|ich bin|mein name ist)\s+([A-Za-zÄÖÜäöüß]+)/i,
    mood: {
      positive: ["gut", "sehr gut", "prima", "super", "ok", "okay", "gut danke"],
      negative: ["schlecht", "nicht gut", "müde", "muede", "traurig", "mies"],
      ackPos: ["Das freut mich!", "Schön zu hören!"],
      ackNeg: ["Das tut mir leid!", "Ich hoffe, es wird bald besser."],
    },
    acks: ["Schön!", "Verstehe.", "Klingt gut.", "Interessant!", "Toll!", "Wirklich?", "Aha!"],
    defaultFollowups: [
      "Erzähl mir mehr!",
      "Kannst du mehr dazu sagen?",
      "Warum denkst du das?",
      "Und was kam dann?",
      "Wie findest du das?",
    ],
  },
};

/* Themen-Erkennung: Schlüsselwörter → Folgefragen pro Sprache */
const TOPICS = {
  food: {
    en: ["What did you eat today?", "Do you like cooking? What is your favorite dish?"],
    fr: ["Qu'est-ce que tu as mangé aujourd'hui ?", "Tu aimes cuisiner ? Quel est ton plat préféré ?"],
    de: ["Was hast du heute gegessen?", "Kochst du gerne? Was ist dein Lieblingsgericht?"],
    keys: ["eat", "food", "lunch", "dinner", "breakfast", "manger", "mangé", "essen", "esse", "frühstück", "pain", "bread"],
  },
  work: {
    en: ["What do you do exactly?", "How is a normal workday for you?"],
    fr: ["Tu fais quoi exactement ?", "Comment se passe ta journée de travail ?"],
    de: ["Was machst du genau?", "Wie sieht dein Arbeitstag aus?"],
    keys: ["work", "job", "office", "travail", "boulot", "arbeit", "job", "büro", "schule", "school"],
  },
  travel: {
    en: ["Where would you like to travel next?", "What is the best trip you ever took?"],
    fr: ["Où veux-tu voyager la prochaine fois ?", "Quel est ton meilleur voyage ?"],
    de: ["Wohin möchtest du als Nächstes reisen?", "Was war deine beste Reise?"],
    keys: ["travel", "trip", "flight", "voyage", "vacances", "urlaub", "reise", "flughafen", "train", "zug"],
  },
  weather: {
    en: ["How is the weather in your city right now?", "Do you prefer summer or winter?"],
    fr: ["Quel temps fait-il chez toi ?", "Tu préfères l'été ou l'hiver ?"],
    de: ["Wie ist das Wetter bei dir gerade?", "Sommer oder Winter – was magst du lieber?"],
    keys: ["weather", "rain", "sun", "temps", "pluie", "wetter", "regen", "sonne", "kalt", "cold"],
  },
  hobby: {
    en: ["How often do you do it?", "When did you start?"],
    fr: ["Tu le fais souvent ?", "Quand as-tu commencé ?"],
    de: ["Wie oft machst du das?", "Wann hast du damit angefangen?"],
    keys: ["hobby", "music", "sport", "guitar", "football", "musique", "musik", "fussball", "fußball", "lesen", "reading", "swim"],
  },
  family: {
    en: ["Do you have brothers or sisters?", "Tell me about your family!"],
    fr: ["Tu as des frères ou des sœurs ?", "Parle-moi de ta famille !"],
    de: ["Hast du Geschwister?", "Erzähl mir von deiner Familie!"],
    keys: ["family", "mother", "father", "sister", "brother", "famille", "mère", "père", "familie", "mutter", "vater", "bruder", "schwester"],
  },
};

/* Häufige Fehlermuster pro Sprache: [regex, korrektur, hinweis] */
const CORRECTIONS = {
  en: [
    [/\bi am agree\b/i, "I agree", "„agree“ ist schon ein Verb – kein „am“ nötig."],
    [/\b(he|she) don't\b/i, "he/she doesn't", "Bei he/she/it heißt es „doesn't“."],
    [/\bpeoples\b/i, "people", "„people“ ist schon der Plural."],
    [/\binformations\b/i, "information", "„information“ hat keinen Plural."],
    [/\badvices\b/i, "advice", "„advice“ ist unbezählbar."],
    [/\bi have (\d+) years\b/i, "I am … years old", "Alter mit „to be“, nicht „have“."],
    [/\bdid you went\b/i, "did you go", "Nach „did“ steht der Infinitiv."],
    [/\bi didn't went\b/i, "I didn't go", "Nach „didn't“ steht der Infinitiv."],
    [/\bmore better\b/i, "better", "„better“ ist schon die Komparativform."],
    [/\bthe yesterday\b/i, "yesterday", "Kein Artikel vor Zeitangaben wie „yesterday“."],
  ],
  fr: [
    [/\bje suis (\d+) ans\b/i, "j'ai … ans", "Alter mit „avoir“, nicht „être“."],
    [/\bje suis fini\b/i, "j'ai fini", "„finir“ wird mit „avoir“ konjugiert."],
    [/\belle a allé\b/i, "elle est allée", "„aller“ wird mit „être“ konjugiert."],
    [/\bje vais à l'école hier\b/i, "je suis allé(e) à l'école hier", "Vergangenheit: passé composé."],
    [/\bles femmes\b/i, "les femmes ✓", "Korrekt! Weiter so."],
  ],
  de: [
    [/\bich habe gegangen\b/i, "ich bin gegangen", "„gehen“ bildet das Perfekt mit „sein“."],
    [/\bich habe gefahren\b/i, "ich bin gefahren", "„fahren“ (Bewegung) mit „sein“."],
    [/\bals ich kind war\b/i, "als ich ein Kind war", "Artikel nicht vergessen: „ein Kind“."],
    [/\bich mag nicht das\b/i, "das mag ich nicht", "Objekt vorne → „das mag ich nicht“."],
    [/\bweil ich bin müde\b/i, "weil ich müde bin", "Nach „weil“ steht das Verb am Ende."],
    [/\bich bin (\d+) jahre alt haben\b/i, "ich bin … Jahre alt", "Alter: „ich bin … Jahre alt“."],
  ],
};

const LESSONS = {
  en: ["Erste Wörter & Begrüßung", "Sich vorstellen", "Zahlen & Alter", "Familie & Freunde", "Essen & Trinken", "Im Restaurant bestellen", "Wegbeschreibungen", "Vergangenheit erzählen", "Pläne & Zukunft", "Frei über Alltagsthemen sprechen"],
  fr: ["Premiers mots & salutations", "Se présenter", "Nombres & âge", "Famille & amis", "Manger et boire", "Commander au restaurant", "Demander son chemin", "Raconter au passé", "Projets & futur", "Parler librement du quotidien"],
  de: ["Erste Wörter & Begrüßung", "Sich vorstellen", "Zahlen & Alter", "Familie & Freunde", "Essen & Trinken", "Im Restaurant bestellen", "Nach dem Weg fragen", "Vergangenheit erzählen", "Pläne & Zukunft", "Frei über Alltag sprechen"],
};

const VOCAB = {
  en: [
    { theme: "Begrüßung", word: "hello", meaning: "hallo", example: "Hello, how are you?" },
    { theme: "Begrüßung", word: "thank you", meaning: "danke", example: "Thank you for your help." },
    { theme: "Alltag", word: "water", meaning: "Wasser", example: "I drink water every day." },
    { theme: "Alltag", word: "to work", meaning: "arbeiten", example: "I work from home." },
    { theme: "Essen", word: "breakfast", meaning: "Frühstück", example: "Breakfast is at eight." },
    { theme: "Essen", word: "bread", meaning: "Brot", example: "I buy fresh bread." },
    { theme: "Reisen", word: "ticket", meaning: "Fahrkarte", example: "Where is my ticket?" },
    { theme: "Reisen", word: "airport", meaning: "Flughafen", example: "The airport is far away." },
  ],
  fr: [
    { theme: "Begrüßung", word: "bonjour", meaning: "guten Tag", example: "Bonjour, comment ça va ?" },
    { theme: "Begrüßung", word: "merci", meaning: "danke", example: "Merci beaucoup !" },
    { theme: "Alltag", word: "l'eau", meaning: "Wasser", example: "Je bois de l'eau." },
    { theme: "Alltag", word: "travailler", meaning: "arbeiten", example: "Je travaille à la maison." },
    { theme: "Essen", word: "le pain", meaning: "Brot", example: "J'achète du pain." },
    { theme: "Essen", word: "le petit-déjeuner", meaning: "Frühstück", example: "Le petit-déjeuner est prêt." },
    { theme: "Reisen", word: "le billet", meaning: "Fahrkarte", example: "Où est mon billet ?" },
    { theme: "Reisen", word: "la gare", meaning: "Bahnhof", example: "La gare est près d'ici." },
  ],
  de: [
    { theme: "Begrüßung", word: "Guten Tag", meaning: "hello / good day", example: "Guten Tag, wie geht es Ihnen?" },
    { theme: "Begrüßung", word: "danke", meaning: "thank you", example: "Danke für deine Hilfe." },
    { theme: "Alltag", word: "das Wasser", meaning: "water", example: "Ich trinke viel Wasser." },
    { theme: "Alltag", word: "arbeiten", meaning: "to work", example: "Ich arbeite von zu Hause." },
    { theme: "Essen", word: "das Brot", meaning: "bread", example: "Ich kaufe frisches Brot." },
    { theme: "Essen", word: "das Frühstück", meaning: "breakfast", example: "Das Frühstück ist um acht." },
    { theme: "Reisen", word: "die Fahrkarte", meaning: "ticket", example: "Wo ist meine Fahrkarte?" },
    { theme: "Reisen", word: "der Bahnhof", meaning: "station", example: "Der Bahnhof ist in der Nähe." },
  ],
};

/* ---------- Zustand ---------- */

const STORAGE_KEY = "frazingo-state-v2";

function defaultState() {
  return {
    lang: null,
    level: null,
    onboarded: false,
    lessonsDone: {},  // lang -> Anzahl abgeschlossener Lektionen
    chat: {},         // lang -> [{role, text, correction}]
    stage: {},        // lang -> Gesprächsphase
    name: {},         // lang -> Name des Lerners
    lastReply: null,  // letzter Folgetext ( gegen Wiederholungen )
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }
  return defaultState();
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

/* ---------- DOM-Helfer ---------- */

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

function pickNoRepeat(arr) {
  if (!arr.length) return "";
  if (arr.length === 1) return arr[0];
  let choice = arr[Math.floor(Math.random() * arr.length)];
  let guard = 0;
  while (choice === state.lastReply && guard < 6) {
    choice = arr[Math.floor(Math.random() * arr.length)];
    guard++;
  }
  state.lastReply = choice;
  return choice;
}

function showView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
  const view = $("#view-" + name);
  if (view) view.classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === name);
  });
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;
    if (view === "chat" && !state.onboarded) { showView("onboarding"); return; }
    if (view === "path") renderPath();
    if (view === "vocab") renderVocab();
    if (view === "settings") renderSettings();
    if (view === "chat") {
      renderChat();
      const history = state.chat[state.lang] || [];
      if (history.length === 0) startConversation();
    }
    showView(view);
  });
});

/* ---------- Audio (Web Speech API) ---------- */

function speak(text, langCode) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = langCode;
  u.rate = state.level === "A1" || state.level === "A2" ? 0.85 : 1;
  window.speechSynthesis.speak(u);
}

/* ---------- Auswahl-Chips ---------- */

function renderLangPicker(container, onPick) {
  container.innerHTML = "";
  Object.entries(LANGS).forEach(([key, lang]) => {
    const chip = el("button", "lang-chip", `${lang.flag} ${lang.name}`);
    chip.type = "button";
    chip.dataset.key = key;
    if (state.lang === key) chip.classList.add("selected");
    chip.addEventListener("click", () => {
      container.querySelectorAll(".lang-chip").forEach((c) => c.classList.remove("selected"));
      chip.classList.add("selected");
      onPick(key);
    });
    container.appendChild(chip);
  });
}

function renderLevelPicker(container, onPick) {
  container.innerHTML = "";
  LEVELS.forEach((lv) => {
    const chip = el("button", "level-chip", lv);
    chip.type = "button";
    chip.title = LEVEL_HINTS[lv];
    if (state.level === lv) chip.classList.add("selected");
    chip.addEventListener("click", () => {
      container.querySelectorAll(".level-chip").forEach((c) => c.classList.remove("selected"));
      chip.classList.add("selected");
      onPick(lv);
    });
    container.appendChild(chip);
  });
}

/* ---------- Onboarding ---------- */

function initOnboarding() {
  renderLangPicker($("#onboard-langs"), (k) => { state.lang = k; save(); });
  renderLevelPicker($("#onboard-levels"), (lv) => { state.level = lv; save(); });
  $("#onboard-start").addEventListener("click", () => {
    if (!state.lang) state.lang = "en";
    if (!state.level) state.level = "A1";
    state.onboarded = true;
    save();
    renderChatHeader();
    renderPath();
    renderVocab();
    renderSettings();
    showView("chat");
    const log = $("#chat-log");
    if (log.children.length === 0) startConversation();
    else renderChat();
  });
}

/* ---------- Chat ---------- */

function renderChatHeader() {
  const lang = LANGS[state.lang];
  $("#chat-tutor-info").textContent =
    `${lang.flag} ${lang.name} · Niveau ${state.level} · Einzelgespräch – ${LEVEL_HINTS[state.level]}`;
}

function renderMsg(m) {
  const div = el("div", "msg " + m.role, m.text);
  if (m.correction) {
    div.appendChild(el("span", "correction", "✎ " + m.correction));
  }
  if (m.role === "tutor") {
    const sp = el("button", "speak-btn", "🔊 Anhören");
    sp.type = "button";
    sp.addEventListener("click", () => speak(m.text, LANGS[state.lang].code));
    div.appendChild(sp);
  }
  return div;
}

function renderChat() {
  const log = $("#chat-log");
  log.innerHTML = "";
  (state.chat[state.lang] || []).forEach((m) => log.appendChild(renderMsg(m)));
  log.scrollTop = log.scrollHeight;
}

function pushMsg(role, text, correction) {
  if (!state.chat[state.lang]) state.chat[state.lang] = [];
  state.chat[state.lang].push({ role, text, correction: correction || null });
  save();
}

function tutorSay(text, correction) {
  pushMsg("tutor", text, correction);
  const log = $("#chat-log");
  log.appendChild(renderMsg({ role: "tutor", text, correction }));
  log.scrollTop = log.scrollHeight;
  speak(text, LANGS[state.lang].code);
}

function startConversation() {
  const lang = state.lang;
  state.stage[lang] = 0;
  state.name[lang] = null;
  save();
  tutorSay(CONVO[lang].stages[0].question);
}

function extractName(text) {
  const convo = CONVO[state.lang];
  const m = text.match(convo.nameRe);
  if (m) {
    const name = m[1];
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  }
  const first = text.trim().split(/\s+/)[0] || "";
  if (/^[A-Za-zÄÖÜäöüßà-ÿ]{2,20}$/.test(first)) {
    return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  }
  return null;
}

function moodAckFor(text) {
  const convo = CONVO[state.lang];
  const lower = text.toLowerCase();
  if (convo.mood.positive.some((w) => lower.includes(w))) return pickNoRepeat(convo.mood.ackPos) + " ";
  if (convo.mood.negative.some((w) => lower.includes(w))) return pickNoRepeat(convo.mood.ackNeg) + " ";
  return "";
}

function topicFollowup(text) {
  const lang = state.lang;
  const lower = text.toLowerCase();
  for (const topic of Object.values(TOPICS)) {
    if (topic.keys.some((w) => lower.includes(w))) {
      return pickNoRepeat(topic[lang]);
    }
  }
  return pickNoRepeat(CONVO[lang].defaultFollowups);
}

/* Ermittelt die nächste Tutor-Antwort im Gesprächsverlauf */
function nextTutorReply(userText) {
  const lang = state.lang;
  const convo = CONVO[lang];
  const stage = state.stage[lang] || 0;

  if (stage === 0) {
    const name = extractName(userText);
    state.name[lang] = name;
    state.stage[lang] = 1;
    save();
    const q = convo.stages[1].question;
    return name ? q.replace("{name}", name) : q.replace(/, \{name\}/, "");
  }
  if (stage === 1) {
    const ack = moodAckFor(userText);
    state.stage[lang] = 2;
    save();
    return convo.stages[2].question.replace("{moodAck}", ack);
  }
  if (stage === 2) {
    state.stage[lang] = 3;
    save();
    return pickNoRepeat(convo.acks) + " " + topicFollowup(userText);
  }

  const ack = pickNoRepeat(convo.acks);
  const followup = topicFollowup(userText);
  return ack + " " + followup;
}

function initChat() {
  $("#chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";

    const correction = findCorrection(text);
    pushMsg("user", text, correction ? null : null);
    const log = $("#chat-log");
    log.appendChild(renderMsg({ role: "user", text }));
    log.scrollTop = log.scrollHeight;

    setTimeout(() => {
      const reply = nextTutorReply(text);
      tutorSay(reply, correction);

      const done = state.lessonsDone[state.lang] || 0;
      const userCount = state.chat[state.lang].filter((m) => m.role === "user").length;
      if (done < LESSONS[state.lang].length && userCount > 0 && userCount % 5 === 0) {
        setTimeout(() => {
          tutorSay(`📚 Lektion ${done + 1} „${LESSONS[state.lang][done]}“ – du machst Fortschritt! Du findest sie im Lernpfad.`);
        }, 1000);
      }
    }, 400);
  });

  const micBtn = $("#mic-btn");
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    let listening = false;
    let rec = null;
    micBtn.addEventListener("click", () => {
      if (listening) { rec.stop(); return; }
      rec = new SR();
      rec.lang = LANGS[state.lang].code;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const said = ev.results[0][0].transcript;
        $("#chat-input").value = said;
        $("#chat-form").dispatchEvent(new Event("submit"));
      };
      rec.onend = () => { listening = false; micBtn.textContent = "🎤 Sprechen"; };
      rec.onerror = () => { listening = false; micBtn.textContent = "🎤 Sprechen"; };
      rec.start();
      listening = true;
      micBtn.textContent = "⏹ Stoppen";
    });
  } else {
    micBtn.textContent = "🎤 Nicht verfügbar";
    micBtn.disabled = true;
    micBtn.title = "Dein Browser unterstützt keine Spracheingabe – tippe einfach.";
  }
}

/* ---------- Korrekturen ---------- */

function findCorrection(text) {
  const list = CORRECTIONS[state.lang] || [];
  for (const [re, fix, hint] of list) {
    if (re.test(text)) {
      return `Besser: „${fix}“ – ${hint}`;
    }
  }
  return null;
}

/* ---------- Lernpfad ---------- */

function renderPath() {
  const list = $("#path-list");
  list.innerHTML = "";
  const lessons = LESSONS[state.lang] || [];
  const done = state.lessonsDone[state.lang] || 0;
  lessons.forEach((title, i) => {
    const li = el("li", "path-item");
    if (i < done) li.classList.add("done");
    else if (i === done) li.classList.add("current");
    else li.classList.add("locked");
    li.appendChild(el("div", "num", i < done ? "✓" : String(i + 1)));
    li.appendChild(el("div", "title", title));
    const status = i < done ? "abgeschlossen" : i === done ? "jetzt dran – im Chat üben" : "gesperrt";
    li.appendChild(el("div", "status", status));
    if (i === done) {
      const btn = el("button", "btn primary", "Abschließen");
      btn.type = "button";
      btn.addEventListener("click", () => {
        state.lessonsDone[state.lang] = done + 1;
        save();
        renderPath();
      });
      li.appendChild(btn);
    }
    list.appendChild(li);
  });
  if (!lessons.length) list.appendChild(el("li", "muted", "Wähle zuerst eine Sprache."));
}

/* ---------- Vokabeln ---------- */

function renderVocab() {
  const controls = $("#vocab-controls");
  const listEl = $("#vocab-list");
  const vocab = VOCAB[state.lang] || [];
  const themes = ["Alle", ...new Set(vocab.map((v) => v.theme))];
  controls.innerHTML = "";
  themes.forEach((t) => {
    const b = el("button", t === "Alle" ? "active" : "", t);
    b.type = "button";
    b.addEventListener("click", () => {
      controls.querySelectorAll("button").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      renderCards(t);
    });
    controls.appendChild(b);
  });

  function renderCards(theme) {
    listEl.innerHTML = "";
    vocab.filter((v) => theme === "Alle" || v.theme === theme).forEach((v) => {
      const card = el("div", "vocab-card");
      const wordRow = el("div", "word");
      wordRow.appendChild(el("span", "", v.word));
      const sp = el("button", "speaker", "🔊");
      sp.type = "button";
      sp.title = "Aussprache anhören";
      sp.addEventListener("click", () => speak(v.word, LANGS[state.lang].code));
      wordRow.appendChild(sp);
      card.appendChild(wordRow);
      card.appendChild(el("div", "meaning", v.meaning));
      card.appendChild(el("div", "example", `„${v.example}“`));
      listEl.appendChild(card);
    });
    if (!listEl.children.length) listEl.appendChild(el("p", "muted", "Wähle zuerst eine Sprache."));
  }

  renderCards("Alle");
}

/* ---------- Einstellungen ---------- */

function renderSettings() {
  renderLangPicker($("#settings-langs"), (k) => {
    state.lang = k;
    save();
    renderChatHeader();
    renderChat();
    if ((state.chat[state.lang] || []).length === 0) startConversation();
    renderPath();
    renderVocab();
  });
  renderLevelPicker($("#settings-levels"), (lv) => {
    state.level = lv;
    save();
    renderChatHeader();
  });
  $("#reset-progress").onclick = () => {
    state = defaultState();
    save();
    $("#chat-log").innerHTML = "";
    initOnboarding();
    showView("onboarding");
  };
}

/* ---------- Start ---------- */

initOnboarding();
initChat();

if (state.onboarded && state.lang) {
  renderChatHeader();
  renderChat();
  if ((state.chat[state.lang] || []).length === 0) startConversation();
  renderPath();
  renderVocab();
  renderSettings();
  showView("chat");
} else {
  showView("onboarding");
}
