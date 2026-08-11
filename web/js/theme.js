/* Kilbride Systems — manual dark/light override on top of system preference. */
(function () {
  const KEY = "kilbride-theme";
  const root = document.documentElement;

  function apply(theme) {
    if (theme === "dark" || theme === "light") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  const saved = localStorage.getItem(KEY);
  if (saved) apply(saved);

  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const currentlyDark = current ? current === "dark" : systemDark;
      const next = currentlyDark ? "light" : "dark";
      apply(next);
      localStorage.setItem(KEY, next);
    });
  });
})();
