"use client";

import { useState } from "react";
import { Icon } from "./Ui";

const starterMoves = [
  { id: "detailing", label: "Car detailing", title: "Sketch an interior clean.", text: "On paper, list what you would clean: seats, floors, and the dashboard. Now write down one thing you wouldn’t include in the basic package.", demo: ["Vacuum seats + floors", "Wipe dashboard", "Stain removal is extra"], color: "#c5b3ff", icon: "card" },
  { id: "lawn", label: "Lawn care", title: "Define one simple visit.", text: "Imagine a small yard. Put into one sentence what you would do on a visit and what the customer should handle separately.", demo: ["Mow the lawn", "Edge the walkway", "Hauling is separate"], color: "#a9edc2", icon: "layers" },
  { id: "cleaning", label: "Home cleaning", title: "Make a room checklist.", text: "Pick one room you already know. Write down the three jobs that would make the biggest difference in a basic clean.", demo: ["Wipe the counter", "Clean the sink", "Sweep the floor"], color: "#ffe0a2", icon: "check" }
] as const;

export function FirstMove() {
  const [choice, setChoice] = useState(0);
  const move = starterMoves[choice];
  return <section id="first-move" className="sla-marketing-section sla-first-move" aria-labelledby="first-move-title">
    <div><p className="sla-eyebrow">Try it free · No account</p><h2 id="first-move-title">Make your first move.</h2>
      <p className="sla-muted">Pick a service. Try one small exercise and see what working on a business actually feels like.</p>
      <div className="sla-starter-options" role="group" aria-label="Choose a sample service">
        {starterMoves.map((item, index) => <button key={item.id} type="button" aria-pressed={index === choice} onClick={() => setChoice(index)}>{item.label}</button>)}
      </div>
      <div aria-live="polite" aria-atomic="true"><h3>{move.title}</h3><p className="sla-muted">{move.text}</p></div>
      <p className="sla-starter-note">Practice on paper first. Before taking on jobs, check what’s safe and allowed where you live. If you’re under 18, ask a trusted adult to help.</p>
    </div>
    <figure className="sla-starter-paper" style={{ backgroundColor: move.color }} aria-label="Example checklist">
      <span className="sla-paper-icon"><Icon name={move.icon} size={27} /></span><figcaption>THE STARTER SHEET<span>EXAMPLE</span></figcaption>
      <ol>{move.demo.map((item, index) => <li key={item}><span>0{index + 1}</span>{item}</li>)}</ol>
      <p>Make it yours.</p>
    </figure>
  </section>;
}
