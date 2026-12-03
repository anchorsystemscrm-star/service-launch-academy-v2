import Link from "next/link";
import { FirstMove } from "@/components/FirstMove";
import { BrandBlock, BrandMark } from "@/components/BrandBlock";
import { PricingPageContent } from "@/components/PricingPageContent";
import { getServiceVisual, ServiceArtwork, serviceTheme } from "@/components/ServiceArtwork";
import { PublicHeader } from "@/components/PublicHeader";
import { Action, Icon, ProgressBar } from "@/components/Ui";
import { businesses } from "@/data/businesses";

const featured = ["window-cleaning", "lawn-care-landscaping", "mobile-car-detailing", "residential-cleaning", "pressure-washing", "painting"];

function ProductPreview() {
  return <figure className="sla-product-preview" aria-label="Illustrative Service Launch Academy workspace">
    <div className="sla-demo-top"><span /><span /><span /><small>Service Launch Academy / Workspace</small></div>
    <div className="sla-demo-body">
      <div className="sla-demo-sidebar"><BrandMark /><div data-active><Icon name="home" size={15} /> Dashboard</div><div><Icon name="blueprint" size={15} /> My Blueprint</div><div><Icon name="coach" size={15} /> AI Coach</div><div><Icon name="library" size={15} /> Library</div></div>
      <div className="sla-demo-content">
        <p className="sla-eyebrow">Your workspace</p><p className="sla-demo-welcome">Let’s build your business.</p>
        <div className="sla-demo-hero"><div><p className="sla-eyebrow">Active blueprint</p><strong>Pressure Washing</strong><small>Foundation · Week 1</small></div><Icon name="blueprint" size={34} /><ProgressBar value={0} label="Illustrative Blueprint progress" /></div>
        <div className="sla-demo-cards"><div><Icon name="check" size={18} /><strong>Your next step</strong><small>Define your starter offer.</small></div><div><Icon name="coach" size={18} /><strong>AI Business Coach</strong><small>Get guidance for your launch.</small></div></div>
      </div>
    </div>
  </figure>;
}

export default function HomePage() {
  const examples = featured.map((id) => ({ id, ...getServiceVisual(id) }));
  return <div className="sla-marketing">
    <PublicHeader />
    <div className="sla-public-wrap sla-store">
      <section className="sla-store-intro" aria-labelledby="store-heading">
        <p className="sla-eyebrow">Service Launch Academy</p>
        <h1 id="store-heading">Start your first <em>service business.</em></h1>
        <p className="sla-muted">Pick a service that sounds like you. We’ll show you what to do first.</p>
        <div className="sla-shortcuts"><Action href="#blueprints">Explore Blueprints</Action><Action href="#first-move" variant="quiet" icon={false}>Try a first move</Action></div>
      </section>
      <nav className="sla-service-shortcuts" aria-label="Jump to a featured service">
        {examples.map((item) => <a key={item.id} href={`#feature-${item.id}`} className="sla-service-theme" style={serviceTheme(item.id)}>
          <ServiceArtwork id={item.id} /><span>{item.label}</span>
        </a>)}
      </nav>
      <section id="blueprints" className="sla-marketing-section sla-featured-services" aria-labelledby="featured-heading">
        <div className="sla-section-heading"><div><h2 id="featured-heading">Find your first service.</h2><p className="sla-muted">Six ideas to get you started.</p></div></div>
        <ul className="sla-featured-rail">
          {examples.map((item) => <li key={item.id} id={`feature-${item.id}`} className="sla-service-theme" style={serviceTheme(item.id)}>
            <article className="sla-service-tile"><div><h3>{item.label}</h3><p>{item.description}</p></div><ServiceArtwork id={item.id} /></article>
          </li>)}
        </ul>
        <Action href="/login?mode=signup" variant="quiet">Create a free account to browse all {businesses.length}</Action>
      </section>
      <FirstMove />
      <section id="how-it-works" className="sla-marketing-section sla-work-spotlight" aria-labelledby="workspace-heading">
        <div><p className="sla-eyebrow">How it works</p><h2 id="workspace-heading">Pick one thing. Take one step.</h2>
          <p className="sla-muted">Name your business, write a simple offer, and see what to work on next.</p>
          <Action href="/login?mode=signup" variant="quiet">Create a free account</Action>
        </div>
        <ProductPreview />
      </section>
      <section className="sla-marketing-section"><PricingPageContent compact /></section>
      <section className="sla-marketing-section sla-faq"><p className="sla-eyebrow">Questions</p><h2>Before you get started</h2>
        {[
          ["Can I explore before subscribing?", "Yes. The sample exercises are open to everyone. A free Preview account lets you browse the library, name a business, and preview a Blueprint. Core unlocks the full launch plan."],
          ["What is a Blueprint?", "A service-specific roadmap with weekly objectives, tasks, examples and operating guidance."],
          ["Which plans include AI Coach?", "Pro and Elite include AI Business Coach. Elite can also help with marketing, work checklists, and images."],
          ["Does my progress follow me to another device?", "Workspace progress is stored in the current browser. Cross-device persistence is planned."]
        ].map(([question, answer]) => <details key={question}><summary>{question}<Icon name="chevron" size={17} /></summary><p>{answer}</p></details>)}
      </section>
      <section className="sla-marketing-cta"><h2>Take the first step.</h2><p className="sla-muted">Explore the library and choose a business to build.</p><Action href="/login?mode=signup">Get started</Action></section>
      <footer className="sla-footer"><BrandBlock href="/" /><nav aria-label="Footer navigation"><Link href="/#blueprints">Blueprints</Link><Link href="/pricing">Pricing</Link><Link href="/login">Sign in</Link></nav><small>Service Launch Academy</small></footer>
    </div>
  </div>;
}
