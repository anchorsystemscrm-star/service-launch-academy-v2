"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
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

const blankOffer = { service: "", included: "", extra: "" };
const blankPrice = { minutes: "", rate: "", supplies: "", travel: "", charge: "" };

function Example({ children }: { children: ReactNode }) {
  return <details className="sla-starter-example"><summary>See an example</summary>{children}</details>;
}

function OfferEditor({ initial, onSave }: { initial?: StarterOffer; onSave: (offer: StarterOffer) => void }) {
  const [draft, setDraft] = useState(initial ?? blankOffer);
  const offer = cleanStarterOffer(draft);
  const change = (key: keyof typeof draft, value: string) => setDraft((old) => ({ ...old, [key]: value }));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (offer) onSave(offer);
  }

  return <>
    <p className="sla-muted">Describe one job you’d be comfortable offering. Start with windows you can safely reach from the ground.</p>
    <Example><p>I clean exterior windows on single-story homes. Includes glass and a quick wipe of the sills. Screens cost extra.</p></Example>
    <form className="sla-starter-form" onSubmit={submit}>
      <label>What do you clean?<input required maxLength={140} value={draft.service} onChange={(e) => change("service", e.target.value)} placeholder="I clean exterior windows on single-story homes" /></label>
      <label>What’s included?<input required maxLength={180} value={draft.included} onChange={(e) => change("included", e.target.value)} placeholder="Exterior glass and a quick wipe of the sills" /></label>
      <label>What costs extra? <span>(optional)</span><input maxLength={140} value={draft.extra} onChange={(e) => change("extra", e.target.value)} placeholder="Screens and tracks" /></label>
      <div className="sla-starter-paper"><p className="sla-eyebrow">Offer preview</p><p>{offer ? starterOfferText(offer) : "Your offer will appear here as you fill in the first two answers."}</p></div>
      <button className="sla-button sla-button--primary" type="submit" disabled={!offer}>Save my offer</button>
    </form>
  </>;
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

  return <>
    <p className="sla-muted">Practice on a single-story home with 12 exterior windows. Assume you can reach them from the ground. This is not a customer quote.</p>
    <Example><p>Two hours at $30 an hour, $5 for supplies and $7 for travel comes to $72. At $95, you’d have $23 left after those costs. Use your own numbers for practice.</p></Example>
    <form className="sla-starter-form" onSubmit={(e) => { e.preventDefault(); if (price) onSave(price); }}>
      <div className="sla-starter-fields">
        {input("minutes", "Time on the job (minutes)", "120")}
        {input("rate", "What’s an hour of your time worth? ($)", "30")}
        {input("supplies", "Supplies ($)", "5", true)}
        {input("travel", "Travel ($)", "7", true)}
      </div>
      {input("charge", "What would you charge? ($)", "95")}
      <dl className="sla-starter-paper sla-starter-math">
        <div><dt>Cost of your time</dt><dd>{timeCost === null ? "Not entered" : starterMoney(timeCost)}</dd></div>
        <div><dt>Total of the costs above</dt><dd>{jobCost === null ? "Not entered" : starterMoney(jobCost)}</dd></div>
        <div><dt>Left after those costs</dt><dd>{left === null ? "Not entered" : starterMoney(left)}</dd></div>
      </dl>
      {left !== null && left < 0 && <p className="sla-starter-warning">That price doesn’t cover the costs you entered. Try a different price and see what changes.</p>}
      <p className="sla-muted sla-starter-note">This doesn’t include taxes or other business costs. Enter dollars without a $ sign.</p>
      <button className="sla-button sla-button--primary" type="submit" disabled={!price}>Save my practice price</button>
    </form>
  </>;
}

function QuoteEditor({ initial, template, onSave }: { initial?: string; template: string; onSave: (quote: string) => void }) {
  const [quote, setQuote] = useState(initial ?? template);
  return <>
    <p className="sla-muted">{initial ? "Review what you saved, or bring in your latest offer and price." : "We’ve filled in your saved offer and practice price. Edit the draft so someone could tell exactly what’s included."} Nothing is sent.</p>
    <Example><p>“12 exterior windows, reachable from the ground. Screen cleaning isn’t included.” A clear quote says what the customer gets and what would cost extra.</p></Example>
    <form className="sla-starter-form" onSubmit={(e) => { e.preventDefault(); if (quote.trim()) onSave(quote.trim()); }}>
      <div className="sla-starter-paper sla-starter-import">
        <p className="sla-eyebrow">Practice only</p>
        <label>Sample quote<textarea rows={9} maxLength={1400} required value={quote} onChange={(e) => setQuote(e.target.value)} /></label>
        {quote !== template && <button type="button" className="sla-button sla-button--quiet" onClick={() => setQuote(template)}>Replace draft with saved offer and price</button>}
      </div>
      <button className="sla-button sla-button--primary" type="submit" disabled={!quote.trim()}>Save my sample quote</button>
    </form>
  </>;
}

function StarterWorkspace({ business }: { business: Business }) {
  const { work, save, hydrated } = useBlueprintStarter(business.id);
  const { panel, hydrated: businessReady } = useBusinessPanel(business, [], [], defaultKpiData);
  const [requestedStep, setRequestedStep] = useState<StarterStep | null>(null);
  const [notice, setNotice] = useState("");
  const [motionKey, setMotionKey] = useState(0);
  const motion = usePersistentState("sla_blueprint_reduce_motion", false);
  const heading = useRef<HTMLHeadingElement>(null);
  const myWorkHeading = useRef<HTMLHeadingElement>(null);
  const quoteCopy = useRef<HTMLTextAreaElement>(null);
  const step = requestedStep ?? nextStarterStep(work);
  const stepIndex = STARTER_STEPS.findIndex(({ id }) => id === step);
  const count = starterCount(work);

  function openStep(id: StarterStep) {
    setNotice("");
    setRequestedStep(id);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function saveWork<K extends StarterStep>(id: K, artifact: NonNullable<StarterWork[K]>, message: string) {
    if (!hydrated) return;
    save(id, artifact);
    setRequestedStep(id);
    setMotionKey((key) => key + 1);
    setNotice(message);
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
  return <div className="sla-starter sla-service-theme" data-reduced-motion={motion.value} style={serviceTheme(business.id)}>
    <header className="sla-card sla-starter-hero">
      <div>
        <p className="sla-eyebrow">Window Cleaning · Starter Blueprint</p>
        <h1>{name || "Build your first job plan"}</h1>
        <p className="sla-muted">{name && "Build your first job plan. "}Write an offer, price a practice job, and turn it into a sample quote.</p>
        <Action href="/blueprint" variant="quiet" icon={false}>Back to full Blueprint</Action>
      </div>
      <ServiceArtwork id={business.id} />
    </header>

    <section className="sla-card sla-starter-roadmap" aria-label="Starter progress">
      <div className="sla-starter-progress"><strong>{count} of 3 saved</strong><a className="sla-button sla-button--quiet" href="#my-work">My Work</a></div>
      <ProgressBar value={Math.round(count / 3 * 100)} label="Saved starter exercises" />
      <ol className="sla-starter-steps">
        {STARTER_STEPS.map((item, i) => {
          const unlocked = i === 0 || (i === 1 ? Boolean(work.offer) : Boolean(work.offer && work.price));
          return <li key={item.id}>
            <button type="button" aria-current={step === item.id ? "step" : undefined} disabled={!unlocked} onClick={() => openStep(item.id)}>
              <span className="sla-starter-step-number">{work[item.id] ? <Icon name="check" size={16} /> : String(i + 1).padStart(2, "0")}</span>
              <span>{item.title}<small>{work[item.id] ? "Saved" : unlocked ? (i === stepIndex ? "Current step" : "Ready") : "Finish the previous step"}</small></span>
            </button>
          </li>;
        })}
      </ol>
    </section>
    <div className="sla-starter-columns">
      <section className="sla-card sla-starter-editor" aria-labelledby="starter-step-heading">
        <div key={step} className="sla-starter-enter">
          <p className="sla-eyebrow">Step {stepIndex + 1} of 3</p>
          <h2 id="starter-step-heading" ref={heading} tabIndex={-1}>{STARTER_STEPS[stepIndex].title}</h2>
          {step === "offer" && <OfferEditor initial={work.offer} onSave={(offer) => saveWork("offer", offer, "Offer saved in My Work.")} />}
          {step === "price" && <PriceEditor initial={work.price?.fields} onSave={(price) => saveWork("price", price, "Practice price saved in My Work.")} />}
          {step === "quote" && work.offer && work.price && <QuoteEditor initial={work.quote} template={starterQuote(work.offer, work.price, name)} onSave={(quote) => saveWork("quote", quote, "Sample quote saved in My Work.")} />}
        </div>
        {Boolean(work[step]) && <div className="sla-starter-next">
          {next ? <button type="button" className="sla-button sla-button--secondary" onClick={() => openStep(next.id)}>{next.title}<Icon name="arrow" size={16} /></button>
            : <button type="button" className="sla-button sla-button--secondary" onClick={() => myWorkHeading.current?.focus()}>Review My Work<Icon name="arrow" size={16} /></button>}
        </div>}
        <p role="status" className="sla-starter-status">{notice}</p>
      </section>
      <section id="my-work" className="sla-card sla-starter-work" aria-labelledby="my-work-heading">
        <h2 id="my-work-heading" ref={myWorkHeading} tabIndex={-1}>My Work</h2>
        <p className="sla-muted">Your saved exercises stay in this browser while you’re signed in.</p>
        {!count && <p className="sla-starter-paper">Save your first offer and it’ll show up here.</p>}
        <div key={motionKey} className={motionKey ? "sla-starter-enter" : undefined}>
          {work.offer && <details open={count === 1}><summary>Your offer</summary><p>{starterOfferText(work.offer)}</p></details>}
          {work.price && <details open={count === 2}><summary>Your practice price · {starterMoney(work.price.charge)}</summary><p>{starterMoney(work.price.jobCost)} in listed costs. {starterMoney(work.price.left)} left after those costs.</p></details>}
          {work.quote && <details open><summary>Your sample quote</summary>
            <textarea ref={quoteCopy} aria-label="Saved sample quote" readOnly rows={8} value={"SAMPLE QUOTE · PRACTICE ONLY\n\n" + work.quote} />
            <button className="sla-button sla-button--secondary" type="button" onClick={() => void copyQuote(work.quote!)}>Copy sample quote</button>
          </details>}
        </div>
        {count === 3 && <p className="sla-starter-paper"><strong>First job plan ready.</strong> You have a saved offer, practice price, and sample quote. When you’re ready for the next step, open your full Blueprint.</p>}
      </section>
    </div>
    <label className="sla-starter-motion"><input type="checkbox" checked={motion.value} onChange={(event) => motion.setValue(event.target.checked)} /> Reduce motion in this Blueprint</label>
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
