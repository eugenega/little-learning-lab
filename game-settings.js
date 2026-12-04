"use strict";

const gardenSettings = (() => {
  const sharedPath = new URL(".", document.currentScript.src).pathname;
  const maxAge = 365 * 24 * 60 * 60;
  const preferences = {
    language: { key: "littleLearningLabLanguage", values: ["en", "es", "ru"] },
    sound: { key: "littleLearningLabSound", values: ["off", "voice", "effects"] },
  };

  function read(key) {
    try {
      const prefix = `${key}=`;
      const encoded = location.protocol === "file:"
        ? localStorage.getItem(key)
        : document.cookie.split(";").map((entry) => entry.trim())
          .find((entry) => entry.startsWith(prefix))?.slice(prefix.length);
      return encoded ? JSON.parse(decodeURIComponent(encoded)) : undefined;
    } catch {
      return undefined;
    }
  }

  function write(key, value, path) {
    const encoded = encodeURIComponent(JSON.stringify(value));
    try {
      if (location.protocol === "file:") {
        localStorage.setItem(key, encoded);
        return;
      }
      const scope = path ? `; Path=${path}` : "";
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${key}=${encoded}; Max-Age=${maxAge}; SameSite=Lax${scope}${secure}`;
    } catch {
      // Browser settings can restrict storage for this page.
    }
  }

  function savePreference(name, value) {
    write(preferences[name].key, value, sharedPath);
  }

  function load(gameKey) {
    const game = read(gameKey) ?? {};
    const settings = { difficulty: game.difficulty };
    for (const [name, { key, values }] of Object.entries(preferences)) {
      const shared = read(key);
      if (values.includes(shared)) {
        settings[name] = shared;
      } else if (values.includes(game[name])) {
        settings[name] = game[name];
        savePreference(name, game[name]);
      }
    }
    return settings;
  }

  function saveDifficulty(gameKey, difficulty) {
    write(gameKey, { difficulty });
  }

  return { load, savePreference, saveDifficulty };
})();
