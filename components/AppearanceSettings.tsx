"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Ui";
import { appearanceEvent, appearanceKey, type AppearancePreference, readAppearance } from "../utils/appearance";

const choices: Array<{ value: AppearancePreference; label: string }> = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" }
];

export function AppearanceSettings() {
  const [preference, setPreference] = useState<AppearancePreference>("light");
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    function sync() {
      try { setPreference(readAppearance(window.localStorage.getItem(appearanceKey))); }
      catch { setPreference("light"); }
    }
    sync();
    setReady(true);
    function handleStorage(event: StorageEvent) {
      if (event.key === appearanceKey || event.key === null) sync();
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function update(value: AppearancePreference) {
    setPreference(value);
    let saved = false;
    try {
      window.localStorage.setItem(appearanceKey, value);
      saved = true;
    } catch { /* The choice still applies to the open page. */ }
    window.dispatchEvent(new CustomEvent(appearanceEvent, { detail: value }));
    setStatus(saved ? "" : "Applied to this tab. Your browser couldn’t save the setting.");
  }

  return <section className="sla-card sla-account-section sla-appearance" id="appearance">
    <span className="sla-section-icon"><Icon name="eye" /></span>
    <div>
      <h2>Appearance</h2>
      <p className="sla-muted" id="appearance-help">System follows your device. This choice is saved in this browser.</p>
      <fieldset className="sla-theme-options" aria-describedby="appearance-help" disabled={!ready}>
        <legend className="sr-only">Choose an appearance</legend>
        {choices.map(({ value, label }) => <label key={value}>
          <input type="radio" name="sla-appearance" value={value} checked={preference === value} onChange={() => update(value)} />
          <span>{label}</span>
        </label>)}
      </fieldset>
      <p className="sla-muted" role="status">{status}</p>
    </div>
  </section>;
}
