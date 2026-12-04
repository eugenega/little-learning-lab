"use strict";

const roundSize = 8;
const silentFeedbackMs = 900;
const nextSoundMode = { off: "voice", voice: "effects", effects: "off" };
const correctVoiceKeys = ["correct", "correct-good", "correct-excellent", "correct-perfect"];
const tableSize = 10;
const daysPerWeek = 7;
const monthsPerYear = 12;
const operation = document.body.dataset.operation;
const game = {
  addition: {
    settingsKey: "numberGardenSettings",
    symbol: "+",
    operatorClip: "plus",
    deckSize: (limit) => Number(limit) + 1,
    question: additionQuestion,
  },
  multiplication: {
    settingsKey: "timesGardenSettings",
    symbol: "×",
    operatorClip: "times",
    deckSize: (factor) => factor === "all" ? tableSize ** 2 : tableSize,
    question: multiplicationQuestion,
  },
  fractions: {
    settingsKey: "fractionGardenSettings",
    deckSize: () => 10,
    question: fractionQuestion,
  },
  clock: {
    settingsKey: "clockGardenSettings",
    deckSize: (interval) => 12 * (60 / Number(interval)),
    question: clockQuestion,
  },
  week: {
    settingsKey: "weekGardenSettings",
    deckSize: () => 2 * daysPerWeek,
    calendarSize: daysPerWeek,
    question: calendarQuestion,
  },
  months: {
    settingsKey: "monthGardenSettings",
    deckSize: () => 2 * monthsPerYear,
    calendarSize: monthsPerYear,
    question: calendarQuestion,
  },
}[operation];

const languages = {
  en: {
    language: "Language",
    progressLabel: "Correct answers this round",
    correctChoice: "{choice}, correct",
    triedChoice: "{choice}, try another",
    starWords: { one: "star", other: "stars" },
    roundCounter: "Problem {number} of {total}",
    roundComplete: "{total} of {total} complete",
    finishHeading: "Round complete!",
    finishSummary: "You earned {total} stars this round.",
    next: "Next problem",
    finishRound: "Finish round",
    again: "Play again",
    correctEquation: "Yes! {left} {symbol} {right} = {result}.",
    correctFraction: "Yes! {result} of the circle is shaded.",
    wholeCircle: "Yes! The whole circle is shaded.",
    shaded: "One of {denominator} equal parts shaded",
    shadedWhole: "The whole circle is shaded",
    caption: "Shaded part",
    fraction: "One over {denominator}",
    whole: "One whole",
    retry: "Try another answer.",
    hint: "Look for {result}.",
    instruction: "Earn a star for each correct answer.",
    soundLabels: { off: "Sound off", voice: "Voice", effects: "Effects" },
    soundActions: { off: "Turn off sound", voice: "Turn on voice", effects: "Use sound effects" },
    audioUnavailable: "Sound is unavailable right now.",
    all: "All",
    addition: {
      label: "Add up to",
      lead: "Let’s add",
      emphasis: "the numbers!",
      tip: "Start with the bigger number and count up.",
      board: "Addition practice",
      heading: "Pick the total",
      equation: "{left} plus {right}",
    },
    multiplication: {
      label: "Factor",
      lead: "Let’s learn",
      emphasis: "times tables!",
      tip: "Multiply by counting equal groups.",
      board: "Multiplication practice",
      heading: "Pick the answer",
      equation: "{left} times {right}",
    },
    fractions: {
      lead: "Find the",
      emphasis: "shaded fraction!",
      tip: "Each slice is the same size.",
      board: "Fraction practice",
      heading: "Pick the shaded fraction",
    },
    clock: {
      label: "Time step",
      steps: { 60: "1h", 5: "5m", 10: "10m", 15: "15m", 30: "30min" },
      lead: "What time",
      emphasis: "is it?",
      tip: "The short hand shows hours. The long hand shows minutes.",
      board: "Clock practice",
      heading: "Pick the time",
      onHour: "The short hand points to {hour}. The long hand points to 12.",
      betweenHours: "The short hand is between {hour} and {nextHour}. The long hand points to {mark}.",
      correct: "Yes! It’s {result}.",
    },
    calendar: {
      after: "What’s next?",
      before: "What came right before?",
      correct: "Yes! It’s {result}.",
    },
    week: {
      lead: "Days of",
      emphasis: "the week",
      tip: "Think about the order of the days.",
      board: "Days of the week practice",
      heading: "Pick the day",
      items: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    },
    months: {
      lead: "Months of",
      emphasis: "the year",
      tip: "After December, the year starts again with January.",
      board: "Months of the year practice",
      heading: "Pick the month",
      items: ["January", "February", "March", "April", "May", "June", "July", "August",
        "September", "October", "November", "December"],
    },
  },
  es: {
    language: "Idioma",
    progressLabel: "Aciertos en esta ronda",
    correctChoice: "{choice}, correcto",
    triedChoice: "{choice}, elige otra respuesta",
    starWords: { one: "estrella", other: "estrellas" },
    roundCounter: "Ejercicio {number} de {total}",
    roundComplete: "{total} de {total} completados",
    finishHeading: "¡Ronda completada!",
    finishSummary: "Ganaste {total} estrellas en esta ronda.",
    next: "Siguiente",
    finishRound: "Terminar ronda",
    again: "Jugar de nuevo",
    correctEquation: "¡Sí! {left} {symbol} {right} = {result}.",
    correctFraction: "¡Sí! La parte sombreada es {result}.",
    wholeCircle: "¡Sí! Todo el círculo está sombreado.",
    shaded: "Una de {denominator} partes iguales está sombreada",
    shadedWhole: "Todo el círculo está sombreado",
    caption: "Parte sombreada",
    fraction: "Uno sobre {denominator}",
    whole: "Un entero",
    retry: "Prueba con otra respuesta.",
    hint: "Busca la respuesta {result}.",
    instruction: "Gana una estrella por cada acierto.",
    soundLabels: { off: "Sonido desactivado", voice: "Voz", effects: "Efectos" },
    soundActions: { off: "Desactivar el sonido", voice: "Activar la voz", effects: "Usar efectos de sonido" },
    audioUnavailable: "No se puede reproducir el audio ahora.",
    all: "Todas",
    addition: {
      label: "Sumas hasta",
      lead: "¡Vamos a",
      emphasis: "sumar!",
      tip: "Empieza con el número mayor y sigue contando.",
      board: "Práctica de sumas",
      heading: "Elige el total",
      equation: "{left} más {right}",
    },
    multiplication: {
      label: "Tabla",
      lead: "¡Vamos a",
      emphasis: "multiplicar!",
      tip: "Cuenta grupos del mismo tamaño para multiplicar.",
      board: "Práctica de multiplicación",
      heading: "Elige la respuesta",
      equation: "{left} por {right}",
    },
    fractions: {
      lead: "¡Encuentra la",
      emphasis: "fracción sombreada!",
      tip: "Todas las partes son del mismo tamaño.",
      board: "Práctica de fracciones",
      heading: "Elige la fracción sombreada",
    },
    clock: {
      label: "Intervalo",
      steps: { 60: "1 h", 5: "5 min", 10: "10 min", 15: "15 min", 30: "30 min" },
      lead: "¿Qué hora",
      emphasis: "es?",
      tip: "La manecilla corta marca las horas. La larga marca los minutos.",
      board: "Práctica del reloj",
      heading: "Elige la hora",
      onHour: "La manecilla corta apunta al {hour}. La larga apunta al 12.",
      betweenHours: "La manecilla corta está entre el {hour} y el {nextHour}. La larga apunta al {mark}.",
      correct: "¡Sí! La hora es {result}.",
    },
    calendar: {
      after: "¿Qué sigue?",
      before: "¿Qué iba justo antes?",
      correct: "¡Sí! La respuesta es {result}.",
    },
    week: {
      lead: "Días de",
      emphasis: "la semana",
      tip: "Piensa en el orden de los días.",
      board: "Práctica de los días de la semana",
      heading: "Elige el día",
      items: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"],
    },
    months: {
      lead: "Meses de",
      emphasis: "el año",
      tip: "Después de diciembre, el año vuelve a empezar en enero.",
      board: "Práctica de los meses del año",
      heading: "Elige el mes",
      items: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
        "septiembre", "octubre", "noviembre", "diciembre"],
    },
  },
  ru: {
    language: "Язык",
    progressLabel: "Правильные ответы в раунде",
    correctChoice: "{choice}, верно",
    triedChoice: "{choice}, выбери другой ответ",
    starWords: { one: "звезда", few: "звезды", many: "звёзд", other: "звезды" },
    roundCounter: "Пример {number} из {total}",
    roundComplete: "{total} из {total} пройдено",
    finishHeading: "Раунд завершён!",
    finishSummary: "В этом раунде ты получил {total} звёзд.",
    next: "Следующий пример",
    finishRound: "Завершить раунд",
    again: "Играть снова",
    correctEquation: "Верно! {left} {symbol} {right} = {result}.",
    correctFraction: "Верно! Закрашено {result} круга.",
    wholeCircle: "Верно! Закрашен весь круг.",
    shaded: "Одна из {denominator} равных частей закрашена",
    shadedWhole: "Закрашен весь круг",
    caption: "Закрашенная часть",
    fraction: "Одна часть из {denominator}",
    whole: "Одна целая",
    retry: "Попробуй другой ответ.",
    hint: "Найди ответ {result}.",
    instruction: "Звезда за каждый верный ответ.",
    soundLabels: { off: "Звук выключен", voice: "Голос", effects: "Эффекты" },
    soundActions: { off: "Выключить звук", voice: "Включить голос", effects: "Включить звуковые эффекты" },
    audioUnavailable: "Сейчас не удаётся воспроизвести звук.",
    all: "Все",
    addition: {
      label: "Суммы до",
      lead: "Давай",
      emphasis: "складывать!",
      tip: "Начни с большего числа и считай дальше.",
      board: "Упражнение на сложение",
      heading: "Выбери сумму",
      equation: "{left} плюс {right}",
    },
    multiplication: {
      label: "Множитель",
      lead: "Давай",
      emphasis: "умножать!",
      tip: "Считай одинаковыми группами, чтобы умножить.",
      board: "Упражнение на умножение",
      heading: "Выбери ответ",
      equation: "{left} умножить на {right}",
    },
    fractions: {
      lead: "Найди",
      emphasis: "закрашенную долю!",
      tip: "Все части одинакового размера.",
      board: "Упражнение с дробями",
      heading: "Выбери закрашенную долю",
    },
    clock: {
      label: "Шаг",
      steps: { 60: "1 ч", 5: "5 мин", 10: "10 мин", 15: "15 мин", 30: "30 мин" },
      lead: "Который",
      emphasis: "час?",
      tip: "Короткая стрелка показывает часы. Длинная показывает минуты.",
      board: "Упражнение с часами",
      heading: "Выбери время",
      onHour: "Короткая стрелка на {hour}. Длинная стрелка на 12.",
      betweenHours: "Короткая стрелка между числами {hour} и {nextHour}. Длинная стрелка на {mark}.",
      correct: "Верно! На часах {result}.",
    },
    calendar: {
      after: "Что дальше?",
      before: "Что шло перед ним?",
      correct: "Верно! Ответ — {result}.",
    },
    week: {
      lead: "Дни",
      emphasis: "недели",
      tip: "Вспомни, в каком порядке идут дни.",
      board: "Упражнение на дни недели",
      heading: "Выбери день",
      items: ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"],
    },
    months: {
      lead: "Месяцы",
      emphasis: "года",
      tip: "После декабря начинается новый год, с января.",
      board: "Упражнение на месяцы года",
      heading: "Выбери месяц",
      items: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август",
        "сентябрь", "октябрь", "ноябрь", "декабрь"],
    },
  },
};

const get = (id) => document.getElementById(id);
const languageSelect = get("language");
const difficultySelect = get("difficulty");
const soundButton = get("sound");
const audioStatus = get("audio-status");
const progress = get("progress");
const play = get("play");
const prompt = get("prompt");
const feedback = get("feedback");
const next = get("next");
const choices = [...document.querySelectorAll(".choice")].map((button) => ({
  button,
  value: button.querySelector(".choice-value"),
  mark: button.querySelector(".mark"),
}));
const fractionShape = get("fraction-shape");
const clockFace = get("clock-face");
const calendarName = get("calendar-name");
const audioPlayer = new Audio();
const audioAvailable = Boolean(audioPlayer.canPlayType("audio/mpeg"));
const rounds = new Map();
const decks = new Map();
let activeLanguage = languageSelect.value;
let difficulty = difficultySelect?.value ?? "";
let stars = 0;
let soundMode = "off";
let playbackId = 0;
let advanceTimer;

function format(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

function text(key, values) {
  const template = languages[activeLanguage][key];
  return values ? format(template, values) : template;
}

function shuffled(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function drawSamples(setting) {
  const deck = decks.get(setting) ?? [];
  const drawn = deck.splice(0, roundSize);
  if (drawn.length < roundSize) {
    const fresh = shuffled(Array.from({ length: game.deckSize(setting) }, (_, index) => index));
    const fill = fresh.filter((value) => !drawn.includes(value)).slice(0, roundSize - drawn.length);
    drawn.push(...fill);
    deck.push(...fresh.filter((value) => !fill.includes(value)));
  }
  decks.set(setting, deck);
  return drawn;
}

function nearby(value, min, max) {
  return [-3, -2, -1, 1, 2, 3].map((offset) => value + offset)
    .filter((choice) => choice >= min && choice <= max);
}

function makeQuestion(details, distractors) {
  const options = shuffled([details.result, ...shuffled(distractors).slice(0, 2)]);
  return { ...details, options, answer: options.indexOf(details.result) };
}

function additionQuestion(sum, limit) {
  const left = Math.floor(Math.random() * (sum + 1));
  return makeQuestion({ left, right: sum - left, result: sum }, nearby(sum, 0, Number(limit)));
}

function multiplicationQuestion(sample, factor) {
  const left = factor === "all" ? Math.floor(sample / tableSize) + 1 : Number(factor);
  const right = sample % tableSize + 1;
  const distractors = nearby(right, 1, tableSize).map((value) => left * value);
  return makeQuestion({ left, right, result: left * right }, distractors);
}

function fractionValue(denominator) {
  return denominator === 1 ? "1" : `1/${denominator}`;
}

function fractionQuestion(sample) {
  const denominator = sample + 1;
  return makeQuestion({ denominator, result: fractionValue(denominator) }, nearby(denominator, 1, 10).map(fractionValue));
}

function clockTime(hour, minute) {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

function clockQuestion(sample, interval) {
  const step = Number(interval);
  const slot = sample * step;
  const hourIndex = Math.floor(slot / 60);
  const hour = hourIndex || 12;
  const minute = slot % 60;
  const nextHour = hour % 12 + 1;
  const result = clockTime(hour, minute);
  const minutes = new Set([minute, (minute + step) % 60, (minute + 60 - step) % 60]);
  const alternatives = [];
  for (const offset of [-2, -1, 0, 1, 2]) {
    const otherHour = (hourIndex + offset + 12) % 12 || 12;
    for (const otherMinute of minutes) {
      if (otherHour !== hour || otherMinute !== minute) alternatives.push(clockTime(otherHour, otherMinute));
    }
  }
  return makeQuestion({ hour, minute, nextHour, result }, alternatives);
}

function calendarQuestion(sample) {
  const size = game.calendarSize;
  const item = sample % size;
  const before = sample >= size;
  const offset = before ? -1 : 1;
  const result = (item + offset + size) % size;
  const alternatives = Array.from({ length: size }, (_, index) => index)
    .filter((index) => index !== item && index !== result);
  return makeQuestion({ item, direction: before ? "before" : "after", result }, alternatives);
}

function calendarItem(index) {
  return languages[activeLanguage][operation].items[index];
}

function newRound(setting) {
  return {
    questions: drawSamples(setting).map((sample) => game.question(sample, setting)),
    index: 0,
    correct: false,
    tried: new Set(),
  };
}

function currentRound() {
  return rounds.get(difficulty);
}

function updateProgress(round) {
  const completed = round.index + Number(round.correct);
  get("round-counter").textContent = text(round.index === roundSize ? "roundComplete" : "roundCounter", {
    number: round.index + 1,
    total: roundSize,
  });
  progress.setAttribute("aria-valuenow", completed);
  [...progress.children].forEach((segment, index) => {
    segment.classList.toggle("complete", index < completed);
    segment.classList.toggle("current", index === round.index && !round.correct);
  });
}

function answerFeedback(round, question) {
  const result = calendarName ? calendarItem(question.result) : question.result;
  if (round.correct) {
    if (fractionShape) return text(question.denominator === 1 ? "wholeCircle" : "correctFraction", question);
    if (clockFace) return format(languages[activeLanguage].clock.correct, question);
    if (calendarName) return format(languages[activeLanguage].calendar.correct, { result });
    return text("correctEquation", { ...question, symbol: game.symbol });
  }
  if (round.tried.size === 2) return text("hint", { result });
  return text(round.tried.size ? "retry" : "instruction");
}

function accessibleChoice(value) {
  if (!fractionShape) return String(value);
  return value === "1" ? text("whole") : text("fraction", { denominator: value.slice(2) });
}

function updateAnswers(round, question) {
  choices.forEach(({ button, value, mark }, index) => {
    const option = calendarName ? calendarItem(question.options[index]) : question.options[index];
    const correct = round.correct && index === question.answer;
    const tried = round.tried.has(index);
    const inactive = round.correct || tried;
    const name = accessibleChoice(option);
    button.classList.toggle("is-correct", correct);
    button.classList.toggle("is-tried", tried);
    button.setAttribute("aria-disabled", String(inactive));
    button.setAttribute("aria-label", correct || tried
      ? text(correct ? "correctChoice" : "triedChoice", { choice: name })
      : name);
    button.tabIndex = inactive ? -1 : 0;
    value.textContent = option;
    mark.textContent = tried ? "×" : "";
  });
  feedback.dataset.result = round.correct ? "correct" : round.tried.size ? "retry" : "";
  feedback.textContent = answerFeedback(round, question);
  get("next-label").textContent = text(round.index === roundSize - 1 ? "finishRound" : "next");
  next.hidden = !round.correct;
}

function drawFraction(denominator) {
  const context = fractionShape.getContext("2d");
  const center = fractionShape.width / 2;
  const radius = center - 5;
  const step = 2 * Math.PI / denominator;
  const colors = getComputedStyle(fractionShape);
  const shaded = colors.getPropertyValue("--success").trim();
  const empty = colors.getPropertyValue("--surface").trim();
  context.clearRect(0, 0, fractionShape.width, fractionShape.height);
  context.lineWidth = 5;
  context.lineJoin = "round";
  context.strokeStyle = colors.getPropertyValue("--ink").trim();
  for (let slice = 0; slice < denominator; slice++) {
    const start = -Math.PI / 2 + slice * step;
    context.beginPath();
    if (denominator > 1) context.moveTo(center, center);
    context.arc(center, center, radius, start, start + step);
    context.closePath();
    context.fillStyle = slice === 0 ? shaded : empty;
    context.fill();
    context.stroke();
  }
}

function drawClock(hour, minute) {
  const context = clockFace.getContext("2d");
  const center = clockFace.width / 2;
  const radius = center - 6;
  const colors = getComputedStyle(clockFace);
  const ink = colors.getPropertyValue("--ink").trim();
  const tick = colors.getPropertyValue("--clock-tick").trim();
  const point = (mark, distance) => {
    const angle = mark * Math.PI / 30 - Math.PI / 2;
    return [center + distance * Math.cos(angle), center + distance * Math.sin(angle)];
  };

  context.clearRect(0, 0, clockFace.width, clockFace.height);
  context.lineWidth = 8;
  context.strokeStyle = ink;
  context.fillStyle = colors.getPropertyValue("--surface").trim();
  context.beginPath();
  context.arc(center, center, radius, 0, 2 * Math.PI);
  context.fill();
  context.stroke();

  context.fillStyle = ink;
  context.font = `800 ${radius * 0.19}px system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineCap = "round";
  for (let mark = 0; mark < 60; mark++) {
    const hourMark = mark % 5 === 0;
    context.strokeStyle = hourMark ? ink : tick;
    context.lineWidth = hourMark ? 5 : 2.5;
    context.beginPath();
    context.moveTo(...point(mark, radius * (hourMark ? 0.88 : 0.92)));
    context.lineTo(...point(mark, radius * 0.95));
    context.stroke();
    if (hourMark) context.fillText(mark / 5 || 12, ...point(mark, radius * 0.74));
  }

  for (const [mark, length, width, color] of [
    [minute, 0.62, 11, colors.getPropertyValue("--clock-minute").trim()],
    [(hour + minute / 60) * 5, 0.4, 20, ink],
  ]) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(center, center);
    context.lineTo(...point(mark, radius * length));
    context.stroke();
  }
  context.beginPath();
  context.arc(center, center, 13, 0, 2 * Math.PI);
  context.fill();
}

function renderRound() {
  const round = currentRound();
  const question = round.questions[round.index];
  updateProgress(round);
  play.hidden = !question;
  get("finish").hidden = Boolean(question);
  if (!question) return;

  if (fractionShape) {
    drawFraction(question.denominator);
    prompt.setAttribute("aria-label", text(question.denominator === 1 ? "shadedWhole" : "shaded", question));
  } else if (clockFace) {
    drawClock(question.hour, question.minute);
    const { onHour, betweenHours } = languages[activeLanguage].clock;
    prompt.setAttribute("aria-label", format(question.minute ? betweenHours : onHour, {
      ...question,
      mark: question.minute / 5,
    }));
  } else if (calendarName) {
    const name = calendarItem(question.item);
    const cue = languages[activeLanguage].calendar[question.direction];
    calendarName.textContent = name;
    get("calendar-direction").textContent = cue;
    prompt.setAttribute("aria-label", `${name}. ${cue}`);
  } else {
    get("left-number").textContent = question.left;
    get("right-number").textContent = question.right;
    prompt.setAttribute("aria-label", format(languages[activeLanguage][operation].equation, question));
  }
  updateAnswers(round, question);
}

function selectRound() {
  if (difficultySelect) {
    difficulty = difficultySelect.value;
    get("range-value").textContent = difficultySelect.selectedOptions[0].textContent;
  }
  if (!rounds.has(difficulty)) rounds.set(difficulty, newRound(difficulty));
  renderRound();
}

function updateStars() {
  const { starWords } = languages[activeLanguage];
  const plural = new Intl.PluralRules(activeLanguage).select(stars);
  get("star-number").textContent = stars;
  get("star-unit").textContent = starWords[plural] ?? starWords.other;
}

function setLanguage() {
  activeLanguage = languageSelect.value;
  document.documentElement.lang = activeLanguage;
  const copy = languages[activeLanguage][operation];
  get("language-code").textContent = activeLanguage.toUpperCase();
  languageSelect.setAttribute("aria-label", text("language"));
  get("title-lead").textContent = copy.lead;
  get("title-emphasis").textContent = copy.emphasis;
  get("tip").textContent = copy.tip;
  get("answer-heading").textContent = copy.heading;
  get("board").setAttribute("aria-label", copy.board);
  progress.setAttribute("aria-label", text("progressLabel"));
  get("finish-heading").textContent = text("finishHeading");
  get("finish-summary").textContent = text("finishSummary", { total: roundSize });
  get("again-label").textContent = text("again");
  if (difficultySelect) get("range-label").textContent = copy.label;
  const all = difficultySelect?.querySelector('option[value="all"]');
  if (all) all.textContent = text("all");
  if (copy.steps) {
    for (const option of difficultySelect.options) option.textContent = copy.steps[option.value];
  }
  if (fractionShape) get("prompt-caption").textContent = text("caption");
  if (audioStatus.textContent) audioStatus.textContent = text("audioUnavailable");
  syncSound();
  updateStars();
  selectRound();
}

function choose(index) {
  const round = currentRound();
  const question = round.questions[round.index];
  if (!question || round.correct || round.tried.has(index)) return;

  if (index === question.answer) {
    round.correct = true;
    stars += 1;
    updateStars();
  } else {
    round.tried.add(index);
  }
  updateProgress(round);
  updateAnswers(round, question);
  playCurrentAudio();
}

function syncSound() {
  const { soundLabels, soundActions } = languages[activeLanguage];
  const status = soundLabels[soundMode];
  const action = soundActions[nextSoundMode[soundMode]];
  soundButton.dataset.soundMode = soundMode;
  soundButton.title = action;
  soundButton.setAttribute("aria-label", `${status}. ${action}.`);
  get("sound-text").textContent = status;
}

function combineVoiceClips(...clips) {
  // Combine MP3 frames so one playback starts from the player's tap.
  return btoa(clips.map((clip) => atob(clip)).join(""));
}

function spokenTime({ hour, minute }, numbers, { exactHours, hourOverrides, minuteOverrides }) {
  const exactHour = exactHours[hour - 1];
  if (minute === 0) return [exactHour];
  const hourClip = activeLanguage === "es" ? exactHour : hourOverrides[hour] ?? numbers[hour];
  return [hourClip, minuteOverrides[minute] ?? numbers[minute]];
}

function voiceClip(round) {
  const clips = mathVoiceClips[activeLanguage];
  const question = round.questions[round.index];
  if (!question) return clips.finish;
  if (round.correct) {
    const praise = clips[correctVoiceKeys[round.index % correctVoiceKeys.length]];
    if (operation === "addition" || operation === "multiplication") {
      return combineVoiceClips(praise, clips.numbers[question.result]);
    }
    if (fractionShape) return combineVoiceClips(praise, mathAnswerClips[activeLanguage].fractions[question.denominator - 1]);
    if (clockFace) return combineVoiceClips(praise, ...spokenTime(question, clips.numbers, mathAnswerClips[activeLanguage]));
    if (operation === "week") return combineVoiceClips(praise, clips.week[question.result]);
    return praise;
  }
  if (round.tried.size === 1) return clips.retry;
  if (fractionShape) return clips.fractions;
  if (clockFace) return clips.clock;
  if (calendarName) return combineVoiceClips(clips[operation][question.item], clips[question.direction]);
  const { left, right } = question;
  return combineVoiceClips(clips.numbers[left], clips[game.operatorClip], clips.numbers[right]);
}

function audioClip(round) {
  if (!audioAvailable) return;
  if (soundMode === "voice") return voiceClip(round);
  if (soundMode !== "effects" || (!round.correct && !round.tried.size)) return;

  const clips = mathEffectClips[round.correct ? "correct" : "retry"];
  const variant = round.correct ? round.index : round.index + round.tried.size - 1;
  return clips[variant % clips.length];
}

function playCurrentAudio() {
  clearTimeout(advanceTimer);
  const id = ++playbackId;
  audioPlayer.pause();
  audioPlayer.onended = null;
  audioPlayer.onerror = null;
  const round = currentRound();
  const clip = audioClip(round);
  const advanceAfterPause = () => {
    if (round.correct) advanceTimer = setTimeout(advanceRound, silentFeedbackMs);
  };
  if (!clip) {
    advanceAfterPause();
    return;
  }

  const onPlaybackError = () => {
    if (id !== playbackId) return;
    playbackId += 1;
    audioPlayer.onended = null;
    audioPlayer.onerror = null;
    audioStatus.textContent = text("audioUnavailable");
    advanceAfterPause();
  };
  audioPlayer.onended = round.correct ? () => {
    if (id === playbackId) advanceRound();
  } : null;
  audioPlayer.onerror = onPlaybackError;
  audioPlayer.src = `data:audio/mpeg;base64,${clip}`;
  audioPlayer.play().then(() => {
    if (id === playbackId && audioStatus.textContent) audioStatus.textContent = "";
  }, onPlaybackError);
}

function advanceRound() {
  const round = currentRound();
  if (!round.correct) return;
  const hadFocus = play.contains(document.activeElement);
  round.index += 1;
  round.correct = false;
  round.tried.clear();
  renderRound();
  if (hadFocus) {
    const focusTarget = round.index === roundSize ? get("finish-heading") : prompt;
    focusTarget.focus();
  }
  playCurrentAudio();
}

for (let index = 0; index < roundSize; index++) {
  const segment = document.createElement("span");
  segment.setAttribute("aria-hidden", "true");
  progress.append(segment);
}
languageSelect.addEventListener("change", () => {
  setLanguage();
  gardenSettings.savePreference("language", activeLanguage);
  playCurrentAudio();
});
difficultySelect?.addEventListener("change", () => {
  selectRound();
  gardenSettings.saveDifficulty(game.settingsKey, difficulty);
  playCurrentAudio();
});
choices.forEach(({ button }, index) => button.addEventListener("click", () => choose(index)));
next.addEventListener("click", advanceRound);

get("again").addEventListener("click", () => {
  rounds.set(difficulty, newRound(difficulty));
  renderRound();
  prompt.focus();
  playCurrentAudio();
});

soundButton.hidden = !audioAvailable;
soundButton.addEventListener("click", () => {
  soundMode = nextSoundMode[soundMode];
  audioStatus.textContent = "";
  syncSound();
  gardenSettings.savePreference("sound", soundMode);
  playCurrentAudio();
});

function applySettings() {
  const settings = gardenSettings.load(game.settingsKey);
  languageSelect.value = settings.language ?? activeLanguage;
  soundMode = settings.sound ?? soundMode;
  if (difficultySelect && [...difficultySelect.options].some((option) => option.value === settings.difficulty)) {
    difficultySelect.value = settings.difficulty;
  }
  setLanguage();
}

applySettings();
window.addEventListener("pageshow", (event) => {
  if (event.persisted) applySettings();
});
