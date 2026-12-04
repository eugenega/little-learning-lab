"use strict";

{
  const nav = document.querySelector(".game-links");
  const links = nav.querySelectorAll("[data-game]");
  const labels = {
    en: {
      nav: "Other games", letters: "Letters", addition: "Addition", tables: "Times tables",
      fractions: "Fractions", clock: "Clock", week: "Days", months: "Months",
    },
    es: {
      nav: "Otros juegos", letters: "Letras", addition: "Sumas", tables: "Tablas",
      fractions: "Fracciones", clock: "Reloj", week: "Días", months: "Meses",
    },
    ru: {
      nav: "Другие игры", letters: "Буквы", addition: "Суммы", tables: "Таблицы",
      fractions: "Дроби", clock: "Часы", week: "Дни", months: "Месяцы",
    },
  };
  const updateLinks = () => {
    const copy = labels[document.documentElement.lang];
    nav.setAttribute("aria-label", copy.nav);
    for (const link of links) link.textContent = copy[link.dataset.game];
  };

  document.getElementById("language").addEventListener("change", updateLinks);
  window.addEventListener("pageshow", updateLinks);
  updateLinks();
}
