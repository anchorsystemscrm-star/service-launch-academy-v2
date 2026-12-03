import Link from "next/link";
import { FirstMove } from "@/components/FirstMove";
import { BrandBlock } from "@/components/BrandBlock";
import { PricingPageContent } from "@/components/PricingPageContent";
import { PublicHeader } from "@/components/PublicHeader";
import { Action, Icon, ProgressBar } from "@/components/Ui";
import { businesses } from "@/data/businesses";

const featured = ["lawn-care-landscaping", "residential-cleaning", "window-cleaning"];

function ProductPreview() {
  return <figure className="sla-product-preview" aria-label="Illustrative Service Launch Academy workspace">
    <div className="sla-demo-top"><span /><span /><span /><small>Service Launch Academy / Workspace</small></div>
    <div className="sla-demo-body">
      <div className="sla-demo-sidebar"><div className="sla-brand-mark"><Icon name="logo" size={17} /></div><div data-active><Icon name="home" size={15} /> Dashboard</div><div><Icon name="blueprint" size={15} /> My Blueprint</div><div><Icon name="coach" size={15} /> AI Coach</div><div><Icon name="library" size={15} /> Library</div></div>
      <div className="sla-demo-content">
        <p className="sla-eyebrow">Your workspace</p><p className="sla-demo-welcome">Let’s build your business.</p>
        <div className="sla-demo-hero"><div><p className="sla-eyebrow">Active blueprint</p><strong>Pressure Washing</strong><small>Foundation · Week 1</small></div><Icon name="blueprint" size={34} /><ProgressBar value={0} label="Illustrative Blueprint progress" /></div>
        <div className="sla-demo-cards"><div><Icon name="check" size={18} /><strong>Your next step</strong><small>Define your starter offer.</small></div><div><Icon name="coach" size={18} /><strong>AI Business Coach</strong><small>Get guidance for your launch.</small></div></div>
      </div>
    </div>
  </figure>;
}

export default function HomePage() {
  const examples = featured.map((id) => businesses.find((item) => item.id === id)).filter((business) => business !== undefined).slice(0, 3);
  return <div className="sla-marketing">
    <PublicHeader />
    <section className="sla-public-hero"><div className="sla-public-wrap sla-public-hero-grid">
      <div><p className="sla-eyebrow"><span className="sla-plan-dot" /> For first-time business owners</p>
        <h1>Your first business starts <em>with one small move.</em></h1>
        <p>Turn a service you know into a business plan. Pick an idea, give it a name, and practice how you’ll explain, price, and deliver your first offer.</p>
        <div className="sla-shortcuts"><Action href="#first-move">Try a first move</Action><Action href="/login?mode=signup" variant="secondary" icon={false}>Create a free account</Action></div>
      </div>
      <ProductPreview />
    </div></section>
    <div className="sla-public-wrap">
      <FirstMove />
      <section id="how-it-works" className="sla-marketing-section"><p className="sla-eyebrow">How it works</p><h2>Build something you can show.</h2>
        <div className="sla-marketing-grid">{[
          { icon: "library", title: "Choose a service", text: "Compare business models, startup costs and the kind of work each service involves." },
          { icon: "blueprint", title: "Make the idea yours", text: "Give it a name and follow a Blueprint. Start with a real output, like a sample quote or a simple service checklist." },
          { icon: "coach", title: "Come back to a clear next step", text: "See what you finished and where to pick up. Share a milestone if you want, without showing your private work." }
        ].map((item) => <article className="sla-card" key={item.title}><span className="sla-section-icon"><Icon name={item.icon as "library" | "blueprint" | "coach"} /></span><h3>{item.title}</h3><p className="sla-muted">{item.text}</p></article>)}</div>
      </section>
      <section id="blueprints" className="sla-marketing-section"><div className="sla-section-heading"><div><p className="sla-eyebrow">Business library</p><h2>Find a business you can build.</h2></div><Action href="/login?mode=signup" variant="secondary">Browse all {businesses.length}</Action></div>
        <div className="sla-marketing-grid">{examples.map((item) => <article className="sla-card" key={item.id}><span className="sla-section-icon"><Icon name="briefcase" /></span><h3>{item.name}</h3><p className="sla-muted">{item.summary}</p><Action href="/login?mode=signup" variant="quiet">Explore Blueprint</Action></article>)}</div>
      </section>
      <section className="sla-marketing-section"><PricingPageContent compact /></section>
      <section className="sla-marketing-section sla-faq"><p className="sla-eyebrow">Questions</p><h2>Before you get started</h2>
        {[
          ["Can I explore before subscribing?", "Yes. The sample exercises are open to everyone. A free Preview account lets you browse the library, name a business, and preview a Blueprint. Core unlocks the full launch plan."],
          ["What is a Blueprint?", "A service-specific roadmap with weekly objectives, tasks, examples and operating guidance."],
          ["Which plans include AI Coach?", "Pro and Elite include AI Business Coach. Elite also includes marketing, SOP and image modes."],
          ["Does my progress follow me to another device?", "Workspace progress is stored in the current browser. Cross-device persistence is planned."]
        ].map(([question, answer]) => <details key={question}><summary>{question}<Icon name="chevron" size={17} /></summary><p>{answer}</p></details>)}
      </section>
      <section className="sla-marketing-cta"><h2>Take the first step.</h2><p className="sla-muted">Explore the library and choose a business to build.</p><Action href="/login?mode=signup">Get started</Action></section>
      <footer className="sla-footer"><BrandBlock href="/" /><nav aria-label="Footer navigation"><Link href="/#blueprints">Blueprints</Link><Link href="/pricing">Pricing</Link><Link href="/login">Sign in</Link></nav><small>Service Launch Academy</small></footer>
    </div>
  </div>;
}
