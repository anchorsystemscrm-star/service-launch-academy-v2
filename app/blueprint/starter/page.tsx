"use client";

import { useRef, useState, type FormEvent } from "react";
import { ServiceArtwork, serviceTheme } from "@/components/ServiceArtwork";
import { Action, Icon, PageHeading, ProgressBar } from "@/components/Ui";
import type { Business } from "@/types/business";
import { defaultKpiData, getBusinessById } from "@/utils/benchmarks";
import {
  STARTER_BUSINESS_ID, STARTER_STEPS, calculateStarterPrice, cleanStarterOffer, getStarterPrice,
  nextStarterStep, starterCount, starterMoney, starterOfferText, starterQuote,
  type StarterOffer, type StarterPriceFields, type StarterStep, type StarterWork
} from "@/utils/blueprintStarter";
import { useAccessProfile, useBlueprintStarter, useBusinessPanel, usePersistentState } from "@/utils/storage";

const stepCopy = {
  offer: {
    short: "Offer",
    instruction: "Say what you clean, what’s included, and what costs extra.",
    explain: "An offer is what someone gets when they hire you. Start with a job you can do safely from the ground.",
    example: "I clean the outside of downstairs windows. Glass and sills are included. Screens cost extra.",
    saved: "Offer saved",
    next: "Next: Price a practice job"
  },
  price: {
    short: "Price",
    instruction: "Try a price for 12 downstairs windows. See what’s left after your costs.",
    explain: "First, add what the job costs you. Then decide what you’d charge. The difference shows what’s left before taxes and other business costs.",
    example: "Two hours at $30, plus $5 for supplies and $7 for travel, costs $72. Charge $95 and you have $23 left.",
    saved: "Practice price saved",
    next: "Next: Build a sample quote"
  },
  quote: {
    short: "Quote",
    instruction: "Check that the job, what’s included, and the price are clear.",
    explain: "A quote tells one customer exactly what you’ll do and what they’ll pay. We used your saved offer and price to get this draft started. Nothing gets sent.",
    example: "12 exterior windows for $95. Glass and sills are included. Screen cleaning costs extra.",
    saved: "Sample quote saved",
    next: "Review My Work"
  }
} satisfies Record<StarterStep, { short: string; instruction: string; explain: string; example: string; saved: string; next: string }>;

const blankOffer = { service: "", included: "", extra: "" };
const blankPrice = { minutes: "", rate: "", supplies: "", travel: "", charge: "" };

function OfferEditor({ initial, onSave }: { initial?: StarterOffer; onSave: (offer: StarterOffer) => void }) {
  const [draft, setDraft] = useState(initial ?? blankOffer);
  const offer = cleanStarterOffer(draft);
  const change = (key: keyof typeof draft, value: string) => setDraft((old) => ({ ...old, [key]: value }));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (offer) onSave(offer);
  }

  return <form className="sla-starter-form" onSubmit={submit}>
      <label>What do you clean?<input required maxLength={140} value={draft.service} onChange={(e) => change("service", e.target.value)} placeholder="e.g. Downstairs exterior windows" /></label>
      <label>What’s included?<input required maxLength={180} value={draft.included} onChange={(e) => change("included", e.target.value)} placeholder="e.g. Glass and sills" /></label>
      <label>What costs extra? <span>(optional)</span><input maxLength={140} value={draft.extra} onChange={(e) => change("extra", e.target.value)} placeholder="e.g. Screens" /></label>
      {offer && <div className="sla-starter-paper"><p className="sla-eyebrow">Offer preview</p><p>{starterOfferText(offer)}</p></div>}
      <button className="sla-button sla-button--primary" type="submit" disabled={!offer}>Save my offer</button>
    </form>;
}

function PriceEditor({ initial, onSave }: { initial?: StarterPriceFields; onSave: (price: NonNullable<StarterWork["price"]>) => void }) {
  const [fields, setFields] = useState(initial ?? blankPrice);
  const { timeCost, jobCost, left } = calculateStarterPrice(fields);
  const price = getStarterPrice(fields);
  const input = (key: keyof StarterPriceFields, label: string, placeholder: string, optional = false) => (
    <label>{label}{optional && <span> (optional)</span>}
      <input inputMode={key === "minutes" ? "numeric" : "decimal"} maxLength={key === "minutes" ? 4 : 8} required={!optional}
        pattern={key === "minutes" ? "[0-9]{1,4}" : "[0-9]{1,5}([.][0-9]{1,2})?"}
        placeholder={placeholder} value={fields[key]} onChange={(e) => setFields((old) => ({ ...old, [key]: e.target.value }))} />
    </label>
  );

  return <form className="sla-starter-form" onSubmit={(e) => { e.preventDefault(); if (price) onSave(price); }}>
      <div className="sla-starter-fields">
        {input("minutes", "Time on the job (minutes)", "120")}
        {input("rate", "Your time per hour ($)", "30")}
        {input("supplies", "Supplies ($)", "5", true)}
        {input("travel", "Travel ($)", "7", true)}
      </div>
      {input("charge", "Your practice price ($)", "95")}
      <dl className="sla-starter-paper sla-starter-math">
        <div><dt>Cost of your time</dt><dd>{timeCost === null ? "Not entered" : starterMoney(timeCost)}</dd></div>
        <div><dt>Total costs</dt><dd>{jobCost === null ? "Not entered" : starterMoney(jobCost)}</dd></div>
        <div><dt>Left after costs</dt><dd>{left === null ? "Not entered" : starterMoney(left)}</dd></div>
      </dl>
      {left !== null && left < 0 && <p className="sla-starter-warning">That price doesn’t cover the costs you entered. Try a different price and see what changes.</p>}
      <p className="sla-muted sla-starter-note">Before taxes and other business costs.</p>
      <button className="sla-button sla-button--primary" type="submit" disabled={!price}>Save my practice price</button>
    </form>;
}

function QuoteEditor({ initial, template, onSave }: { initial?: string; template: string; onSave: (quote: string) => void }) {
  const [quote, setQuote] = useState(initial ?? template);
  return <form className="sla-starter-form" onSubmit={(e) => { e.preventDefault(); if (quote.trim()) onSave(quote.trim()); }}>
      <div className="sla-starter-paper sla-starter-import">
        <p className="sla-eyebrow">Practice only · Not sent</p>
        <label>Sample quote<textarea rows={9} maxLength={1400} required value={quote} onChange={(e) => setQuote(e.target.value)} /></label>
        {quote !== template && <button type="button" className="sla-button sla-button--quiet" onClick={() => setQuote(template)}>Replace draft with saved offer and price</button>}
      </div>
      <button className="sla-button sla-button--primary" type="submit" disabled={!quote.trim()}>Save my sample quote</button>
    </form>;
}

function StarterWorkspace({ business }: { business: Business }) {
  const { work, save, hydrated } = useBlueprintStarter(business.id);
  const { panel, hydrated: businessReady } = useBusinessPanel(business, [], [], defaultKpiData);
  const [requestedStep, setRequestedStep] = useState<StarterStep | null>(null);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [motionKey, setMotionKey] = useState(0);
  const motion = usePersistentState("sla_blueprint_reduce_motion", false);
  const heading = useRef<HTMLHeadingElement>(null);
  const savedHeading = useRef<HTMLHeadingElement>(null);
  const myWorkHeading = useRef<HTMLHeadingElement>(null);
  const quoteCopy = useRef<HTMLTextAreaElement>(null);
  const step = requestedStep ?? nextStarterStep(work);
  const stepIndex = STARTER_STEPS.findIndex(({ id }) => id === step);
  const count = starterCount(work);

  function openStep(id: StarterStep) {
    setNotice("");
    setRequestedStep(id);
    setEditing(false);
    requestAnimationFrame(() => (work[id] ? savedHeading.current : heading.current)?.focus());
  }

  function saveWork<K extends StarterStep>(id: K, artifact: NonNullable<StarterWork[K]>) {
    if (!hydrated) return;
    save(id, artifact);
    setRequestedStep(id);
    setMotionKey((key) => key + 1);
    setNotice("");
    setEditing(false);
    requestAnimationFrame(() => savedHeading.current?.focus());
  }

  async function copyQuote(quote: string) {
    try {
      await navigator.clipboard.writeText("SAMPLE QUOTE · PRACTICE ONLY\n\n" + quote);
      setNotice("Sample quote copied.");
    } catch {
      setNotice("Copy isn’t available here. The sample quote is selected so you can copy it yourself.");
      quoteCopy.current?.focus();
      quoteCopy.current?.select();
    }
  }

  if (!hydrated || !businessReady) return <p role="status">Opening your starter plan…</p>;

  const name = panel.businessName.trim();
  const next = stepIndex < 2 ? STARTER_STEPS[stepIndex + 1] : null;
  const copy = stepCopy[step];
  const showSaved = Boolean(work[step]) && !editing;
  return <div className="sla-starter sla-service-theme" data-reduced-motion={motion.value} style={serviceTheme(business.id)}>
    <header className="sla-card sla-starter-hero">
      <div>
        <p className="sla-eyebrow">Window Cleaning · Starter Blueprint</p>
        <h1>{name || "Build your first job plan"}</h1>
      </div>
      <ServiceArtwork id={business.id} />
    </header>

    <section className="sla-card sla-starter-roadmap" aria-label="Starter progress">
      <div className="sla-starter-progress"><strong>{count} of 3 saved</strong><a className="sla-button sla-button--quiet" href="#my-work">My Work</a></div>
      <ProgressBar value={Math.round(count / 3 * 100)} label="Saved starter exercises" />
      <ol className="sla-starter-steps">
        {STARTER_STEPS.map((item, i) => {
          const unlocked = i === 0 || (i === 1 ? Boolean(work.offer) : Boolean(work.offer && work.price));
          const state = work[item.id] ? "Saved" : unlocked ? "Ready" : "Locked";
          return <li key={item.id}>
            <button type="button" aria-current={step === item.id ? "step" : undefined} aria-label={`${i + 1}. ${item.title} · ${state}`} disabled={!unlocked} onClick={() => openStep(item.id)}>
              <span className="sla-starter-step-number" aria-hidden="true">{work[item.id] ? <Icon name="check" size={14} /> : i + 1}</span>
              <span>{stepCopy[item.id].short}</span>
            </button>
          </li>;
        })}
      </ol>
    </section>
    <div className="sla-starter-columns">
      <section className="sla-card sla-starter-editor" aria-labelledby="starter-step-heading">
        <div key={step + (showSaved ? "-saved" : "-edit")} className="sla-starter-enter">
          {showSaved ? <>
            <p className="sla-eyebrow sla-starter-saved-label"><Icon name="check" size={17} /> Step {stepIndex + 1} saved</p>
            <h2 id="starter-step-heading" ref={savedHeading} tabIndex={-1}>{copy.saved}</h2>
            <div className="sla-starter-paper sla-starter-saved-preview">
              {step === "offer" && work.offer && <p>{starterOfferText(work.offer)}</p>}
              {step === "price" && work.price && <p><strong>{starterMoney(work.price.charge)}</strong> practice price · <strong>{starterMoney(work.price.left)}</strong> left after listed costs</p>}
              {step === "quote" && <p>Your offer, practice price, and sample quote are ready in My Work.</p>}
            </div>
            <div className="sla-starter-next">
              <button type="button" className="sla-button sla-button--primary" onClick={() => next ? openStep(next.id) : myWorkHeading.current?.focus()}>{copy.next}<Icon name="arrow" size={16} /></button>
              <button type="button" className="sla-button sla-button--quiet" onClick={() => { setEditing(true); requestAnimationFrame(() => heading.current?.focus()); }}>Edit {copy.short.toLowerCase()}</button>
            </div>
          </> : <>
            <p className="sla-eyebrow">Step {stepIndex + 1} of 3</p>
            <h2 id="starter-step-heading" ref={heading} tabIndex={-1}>{STARTER_STEPS[stepIndex].title}</h2>
            <p className="sla-starter-instruction">{copy.instruction}</p>
            <details className="sla-starter-example">
              <summary><span aria-hidden="true">?</span> Explain like I’m 5</summary>
              <div className="sla-starter-explanation"><p>{copy.explain}</p><p><strong>Example:</strong> {copy.example}</p></div>
            </details>
            {step === "offer" && <OfferEditor initial={work.offer} onSave={(offer) => saveWork("offer", offer)} />}
            {step === "price" && <PriceEditor initial={work.price?.fields} onSave={(price) => saveWork("price", price)} />}
            {step === "quote" && work.offer && work.price && <QuoteEditor initial={work.quote} template={starterQuote(work.offer, work.price, name)} onSave={(quote) => saveWork("quote", quote)} />}
          </>}
        </div>
      </section>
      <section id="my-work" className="sla-card sla-starter-work" aria-labelledby="my-work-heading">
        <h2 id="my-work-heading" ref={myWorkHeading} tabIndex={-1}>My Work</h2>
        <p role="status" className="sla-starter-status">{notice}</p>
        <p className="sla-muted">Saved in this browser while signed in.</p>
        {!count && <p className="sla-starter-paper">Save your first offer and it’ll show up here.</p>}
        <div key={motionKey} className={motionKey ? "sla-starter-enter" : undefined}>
          {work.offer && <details open={count === 1}><summary>Your offer</summary><p>{starterOfferText(work.offer)}</p></details>}
          {work.price && <details open={count === 2}><summary>Your practice price · {starterMoney(work.price.charge)}</summary><p>{starterMoney(work.price.jobCost)} in listed costs. {starterMoney(work.price.left)} left after those costs.</p></details>}
          {work.quote && <details open><summary>Your sample quote</summary>
            <textarea ref={quoteCopy} aria-label="Saved sample quote" readOnly rows={8} value={"SAMPLE QUOTE · PRACTICE ONLY\n\n" + work.quote} />
            <button className="sla-button sla-button--secondary" type="button" onClick={() => void copyQuote(work.quote!)}>Copy sample quote</button>
          </details>}
        </div>
        {count === 3 && <Action href="/blueprint" variant="secondary">Open full Blueprint</Action>}
      </section>
    </div>
    <footer className="sla-starter-footer">
      <Action href="/blueprint" variant="quiet" icon={false}>Back to full Blueprint</Action>
      <label className="sla-starter-motion"><input type="checkbox" checked={motion.value} onChange={(event) => motion.setValue(event.target.checked)} /> Reduce motion in this Blueprint</label>
    </footer>
  </div>;
}

export default function WindowCleaningStarterPage() {
  const { profile } = useAccessProfile();
  const business = getBusinessById(profile.selectedBusinessId);
  if (!business || business.id !== STARTER_BUSINESS_ID) {
    return <PageHeading title="This starter plan is for Window Cleaning" description="Your selected Blueprint hasn’t changed." action={<Action href="/blueprint">Open your Blueprint</Action>} />;
  }
  return <StarterWorkspace key={business.id} business={business} />;
}
