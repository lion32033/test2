"use strict";

/* ---------- Daten ---------- */

const LANGS = {
  en: { name: "Englisch", flag: "🇬🇧", code: "en-US", greeting: "Hello! I'm your Frazingo tutor. What's your name?", prompt: "Say it in English:" },
  fr: { name: "Französisch", flag: "🇫🇷", code: "fr-FR", greeting: "Bonjour ! Je suis ton tuteur Frazingo. Comment tu t'appelles ?", prompt: "Réponds en français :" },
  de: { name: "Deutsch", flag: "🇩🇪", code: "de-DE", greeting: "Hallo! Ich bin dein Frazingo-Tutor. Wie heißt du?", prompt: "Antworte auf Deutsch:" },
  es: { name: "Spanisch", flag: "🇪🇸", code: "es-ES", greeting: "¡Hola! Soy tu tutor de Frazingo. ¿Cómo te llamas?", prompt: "Responde en español:" },
  it: { name: "Italienisch", flag: "🇮🇹", code: "it-IT", greeting: "Ciao! Sono il tuo tutor Frazingo. Come ti chiami?", prompt: "Rispondi in italiano:" },
};

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

const LEVEL_HINTS = {
  A1: "Antworten bleiben kurz und einfach.",
  A2: "Einfache Sätze mit häufigen Wörtern.",
  B1: "Zusammenhängende Sätze zu Alltagsthemen.",
  B2: "Flüssiger Austausch mit Detailfragen.",
  C1: "Nuancierte Gespräche und Ausdrucksweisen.",
};

/* Häufige Fehlermuster pro Sprache: [regex, korrektur, hinweis] */
const CORRECTIONS = {
  en: [
    [/\bi am agree\b/i, "I agree", "„agree“ ist schon ein Verb – kein „am“ nötig."],
    [/\bhe don't\b/i, "he doesn't", "Bei he/she/it heißt es „doesn't“."],
    [/\bshe don't\b/i, "she doesn't", "Bei he/she/it heißt es „doesn't“."],
    [/\bpeoples\b/i, "people", "„people“ ist schon der Plural."],
    [/\binformations\b/i, "information", "„information“ hat keinen Plural."],
    [/\badvices\b/i, "advice", "„advice“ ist unbezählbar."],
    [/\bi have \d+ years\b/i, "I am … years old", "Alter mit „to be“, nicht „have“."],
    [/\bdid you went\b/i, "did you go", "Nach „did“ steht der Infinitiv."],
    [/\bi didn't went\b/i, "I didn't go", "Nach „didn't“ steht der Infinitiv."],
    [/\bmore better\b/i, "better", "„better“ ist schon die Komparativform."],
    [/\bthe yesterday\b/i, "yesterday", "Kein Artikel vor Zeitangaben wie „yesterday“."],
    [/\bi am living since\b/i, "I have been living since", "Handlungen bis jetzt: Present Perfect Continuous."],
  ],
  fr: [
    [/\bje suis \d+ ans\b/i, "j'ai … ans", "Alter mit „avoir“, nicht „être“."],
    [/\bje vais à l'école hier\b/i, "je suis allé(e) à l'école hier", "Vergangenheit: passé composé."],
    [/\bles informations\b/i, "les informations ✓ (ok) / des nouvelles", "Hinweis: „informations“ im Deutschen ≠ français."],
    [/\bje suis fini\b/i, "j'ai fini", "„finir“ wird mit „avoir“ konjugiert."],
    [/\belle a allé\b/i, "elle est allée", "„aller“ wird mit „être“ konjugiert."],
    [/\bje pense que oui\b/i, "je pense que oui ✓", "Korrektes Französisch – weiter so!"],
  ],
  de: [
    [/\bich bin \d+ jahre alt haben\b/i, "ich bin … Jahre alt", "Alter: „ich bin … Jahre alt“."],
    [/\bich habe gegangen\b/i, "ich bin gegangen", "„gehen“ bildet das Perfekt mit „sein“."],
    [/\bich habe gefahren\b/i, "ich bin gefahren", "„fahren“ (bewegung) mit „sein“."],
    [/\bals ich kind war\b/i, "als ich ein Kind war", "Artikel nicht vergessen: „ein Kind“."],
    [/\bich mag nicht das\b/i, "das mag ich nicht", "Objekt vorne → „das mag ich nicht“."],
    [/\bweil ich bin müde\b/i, "weil ich müde bin", "Nach „weil“ steht das Verb am Ende."],
  ],
  es: [
    [/\byo soy \d+ años\b/i, "tengo … años", "Alter mit „tener“, nicht „ser“."],
    [/\byo tener\b/i, "yo tengo", "1. Person Singular: „tengo“."],
    [/\bmas mejor\b/i, "mejor", "„mejor“ ist schon der Komparativ."],
  ],
  it: [
    [/\bio ho \d+ anni sono\b/i, "ho … anni", "Alter: „ho … anni“."],
    [/\bio sono andato a scuola ieri\b/i, "sono andato/a a scuola ieri ✓", "Korrekt!"],
    [/\bpiù meglio\b/i, "meglio", "„meglio“ ist schon der Komparativ."],
  ],
};

const TOPIC_REPLIES = {
  en: {
    food: ["Nice! What did you eat today?", "Do you like cooking? What is your favorite dish?"],
    work: ["Interesting. What do you do exactly?", "How is a normal workday for you?"],
    travel: ["Great topic! Where would you like to travel next?", "What is the best trip you ever took?"],
    weather: ["And how is the weather in your city right now?", "Do you prefer summer or winter?"],
    hobby: ["Cool hobby! How often do you do it?", "When did you start?"],
    default: ["Tell me more!", "Interesting. Can you say more about that?", "Why do you think that?", "And what happened next?"],
  },
  fr: {
    food: ["Super ! Qu'est-ce que tu as mangé aujourd'hui ?", "Tu aimes cuisiner ? Quel est ton plat préféré ?"],
    work: ["Intéressant. Tu fais quoi exactement ?", "Comment se passe ta journée de travail ?"],
    travel: ["Bon sujet ! Où veux-tu voyager la prochaine fois ?", "Quel est ton meilleur voyage ?"],
    weather: ["Et quel temps fait-il chez toi ?", "Tu préfères l'été ou l'hiver ?"],
    hobby: ["Joli passe-temps ! Tu le fais souvent ?", "Quand as-tu commencé ?"],
    default: ["Raconte-moi encore !", "Intéressant. Tu peux en dire plus ?", "Pourquoi penses-tu cela ?", "Et ensuite ?"],
  },
  de: {
    food: ["Schön! Was hast du heute gegessen?", "Kochst du gerne? Was ist dein Lieblingsgericht?"],
    work: ["Interessant. Was machst du genau?", "Wie sieht dein Arbeitstag aus?"],
    travel: ["Gutes Thema! Wohin möchtest du als Nächstes reisen?", "Was war deine beste Reise?"],
    weather: ["Und wie ist das Wetter bei dir gerade?", "Sommer oder Winter – was magst du lieber?"],
    hobby: ["Tolles Hobby! Wie oft machst du das?", "Wann hast du damit angefangen?"],
    default: ["Erzähl mir mehr!", "Interessant. Kannst du mehr dazu sagen?", "Warum denkst du das?", "Und was kam dann?"],
  },
  es: {
    default: ["¡Cuéntame más!", "Interesante. ¿Puedes decir más?", "¿Por qué piensas eso?", "¿Y después?"],
  },
  it: {
    default: ["Raccontami di più!", "Interessante. Puoi dire di più?", "Perché pensi così?", "E poi?"],
  },
};

const TOPIC_KEYWORDS = {
  food: ["eat", "food", "lunch", "dinner", "breakfast", "manger", "mangé", "essen", "esse", "comer", "mangiare"],
  work: ["work", "job", "office", "travail", "boulot", "arbeit", "job", "trabajo", "lavoro"],
  travel: ["travel", "trip", "flight", "voyage", "vacances", "reise", "urlaub", "viaje", "viaggio"],
  weather: ["weather", "rain", "sun", "temps", "pluie", "wetter", "regen", "tiempo", "clima", "tempo"],
  hobby: ["hobby", "music", "sport", "guitar", "football", "musique", "sport", "musik", "fussball", "fútbol", "calcio"],
};

const LESSONS = {
  en: ["Erste Wörter & Begrüßung", "Sich vorstellen", "Zahlen & Alter", "Familie & Freunde", "Essen & Trinken", "Im Restaurant bestellen", "Wegbeschreibungen", "Vergangenheit erzählen", "Pläne & Zukunft", "Frei über Alltagsthemen sprechen"],
  fr: ["Premiers mots & salutations", "Se présenter", "Nombres & âge", "Famille & amis", "Manger et boire", "Commander au restaurant", "Demander son chemin", "Raconter au passé", "Projets & futur", "Parler librement du quotidien"],
  de: ["Erste Wörter & Begrüßung", "Sich vorstellen", "Zahlen & Alter", "Familie & Freunde", "Essen & Trinken", "Im Restaurant bestellen", "Nach dem Weg fragen", "Vergangenheit erzählen", "Pläne & Zukunft", "Frei über Alltag sprechen"],
  es: ["Primeras palabras y saludos", "Presentarse", "Números y edad", "Familia y amigos", "Comer y beber", "Pedir en un restaurante", "Pedir direcciones", "Contar en pasado", "Planes y futuro", "Hablar del día a día"],
  it: ["Prime parole e saluti", "Presentarsi", "Numeri ed età", "Famiglia e amici", "Mangiare e bere", "Ordinare al ristorante", "Chiedere indicazioni", "Raccontare al passato", "Piani e futuro", "Parlare della vita quotidiana"],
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
    { theme: "Begrüßung", word: "Guten Tag", meaning: "bonjour / good day", example: "Guten Tag, wie geht es Ihnen?" },
    { theme: "Begrüßung", word: "danke", meaning: "merci", example: "Danke für deine Hilfe." },
    { theme: "Alltag", word: "das Wasser", meaning: "l'eau", example: "Ich trinke viel Wasser." },
    { theme: "Alltag", word: "arbeiten", meaning: "travailler", example: "Ich arbeite von zu Hause." },
    { theme: "Essen", word: "das Brot", meaning: "le pain", example: "Ich kaufe frisches Brot." },
    { theme: "Essen", word: "das Frühstück", meaning: "le petit-déjeuner", example: "Das Frühstück ist um acht." },
    { theme: "Reisen", word: "die Fahrkarte", meaning: "le billet", example: "Wo ist meine Fahrkarte?" },
    { theme: "Reisen", word: "der Bahnhof", meaning: "la gare", example: "Der Bahnhof ist in der Nähe." },
  ],
  es: [
    { theme: "Begrüßung", word: "hola", meaning: "hallo", example: "Hola, ¿qué tal?" },
    { theme: "Alltag", word: "el agua", meaning: "Wasser", example: "Bebo agua." },
    { theme: "Essen", word: "el pan", meaning: "Brot", example: "Compro pan." },
    { theme: "Reisen", word: "el billete", meaning: "Fahrkarte", example: "¿Dónde está mi billete?" },
  ],
  it: [
    { theme: "Begrüßung", word: "ciao", meaning: "hallo", example: "Ciao, come stai?" },
    { theme: "Alltag", word: "l'acqua", meaning: "Wasser", example: "Bevo acqua." },
    { theme: "Essen", word: "il pane", meaning: "Brot", example: "Compro il pane." },
    { theme: "Reisen", word: "il biglietto", meaning: "Fahrkarte", example: "Dov'è il mio biglietto?" },
  ],
};

/* ---------- Zustand ---------- */

const STORAGE_KEY = "frazingo-state-v1";

function defaultState() {
  return {
    lang: null,
    level: null,
    onboarded: false,
    lessonsDone: {}, // lang -> number of completed lessons
    chat: {},        // lang -> [{role, text, correction}]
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

/* ---------- Onboarding ---------- */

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
    if (!state.chat[state.lang] || state.chat[state.lang].length === 0) {
      tutorSay(LANGS[state.lang].greeting);
    } else {
      renderChat();
    }
  });
}

/* ---------- Chat ---------- */

function renderChatHeader() {
  const lang = LANGS[state.lang];
  $("#chat-tutor-info").textContent =
    `${lang.flag} ${lang.name} · Niveau ${state.level} · Einzelgespräch – ${LEVEL_HINTS[state.level]}`;
}

function pushMsg(role, text, correction) {
  if (!state.chat[state.lang]) state.chat[state.lang] = [];
  state.chat[state.lang].push({ role, text, correction: correction || null });
  save();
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

function tutorSay(text, correction) {
  pushMsg("tutor", text, correction);
  $("#chat-log").appendChild(renderMsg({ role: "tutor", text, correction }));
  const log = $("#chat-log");
  log.scrollTop = log.scrollHeight;
  speak(text, LANGS[state.lang].code);
}

function findCorrection(text) {
  const list = CORRECTIONS[state.lang] || [];
  for (const [re, fix, hint] of list) {
    if (re.test(text)) {
      return `Besser: „${fix}“ – ${hint}`;
    }
  }
  return null;
}

function findReply(text) {
  const replies = TOPIC_REPLIES[state.lang] || TOPIC_REPLIES.en;
  const lower = text.toLowerCase();
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => lower.includes(w))) {
      const arr = replies[topic] || replies.default;
      return arr[Math.floor(Math.random() * arr.length)];
    }
  }
  const arr = replies.default;
  return arr[Math.floor(Math.random() * arr.length)];
}

function initChat() {
  $("#chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    pushMsg("user", text);
    $("#chat-log").appendChild(renderMsg({ role: "user", text }));
    const log = $("#chat-log");
    log.scrollTop = log.scrollHeight;

    setTimeout(() => {
      const correction = findCorrection(text);
      const reply = findReply(text);
      tutorSay(reply, correction);
      const done = (state.lessonsDone[state.lang] || 0);
      if (done < LESSONS[state.lang].length && (state.chat[state.lang].filter((m) => m.role === "user").length % 5 === 0)) {
        setTimeout(() => {
          tutorSay(`📚 Lektion ${done + 1} „${LESSONS[state.lang][done]}“ – du machst Fortschritt! Du findest sie im Lernpfad.`);
        }, 900);
      }
    }, 350);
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
  renderPath();
  renderVocab();
  renderSettings();
  showView("chat");
} else {
  showView("onboarding");
}
