export type AppearancePreference = "light" | "dark" | "system";
export const appearanceKey = "sla_appearance";
export const appearanceEvent = "sla:appearance";

export function readAppearance(value: unknown): AppearancePreference {
  return value === "dark" || value === "system" ? value : "light";
}

// Fixed source, applied before paint; only known theme values may enter the DOM.
export const appearanceBoot = `(() => {
  const key = ${JSON.stringify(appearanceKey)};
  const eventName = ${JSON.stringify(appearanceEvent)};
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const valid = (value) => value === "dark" || value === "system" ? value : "light";
  function read() {
    try { return valid(window.localStorage.getItem(key)); }
    catch { return "light"; }
  }
  let preference = read();
  function apply() {
    const dark = preference === "dark" || (preference === "system" && media.matches);
    const theme = dark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    let meta = document.getElementById("sla-theme-color");
    if (!meta && document.head) {
      meta = document.createElement("meta");
      meta.id = "sla-theme-color";
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    if (meta) meta.setAttribute("content", dark ? "#111827" : "#f8f7f3");
  }
  apply();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply, { once: true });
  window.addEventListener(eventName, e => { preference = valid(e.detail); apply(); });
  window.addEventListener("storage", e => { if (e.key === key || e.key === null) { preference = read(); apply(); } });
  if (media.addEventListener) media.addEventListener("change", apply);
  else if (media.addListener) media.addListener(apply);
})();`;
