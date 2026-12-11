(function () {
  const buttons = document.querySelectorAll(".lang-btn");
  function setLang(lang) {
    document.documentElement.setAttribute("data-active-lang", lang);
    document.documentElement.lang = lang;
    buttons.forEach((btn) => btn.classList.toggle("active", btn.dataset.lang === lang));
    document.querySelectorAll("[data-da][data-en]").forEach((el) => {
      el.textContent = el.getAttribute("data-" + lang);
    });
  }
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });
})();
