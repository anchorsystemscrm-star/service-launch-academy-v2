import Link from "next/link";
import { BrandBlock } from "./BrandBlock";
import { Action } from "./Ui";

export function PublicHeader() {
  return <header className="sla-public-header"><div className="sla-public-wrap">
    <BrandBlock href="/" />
    <nav aria-label="Product navigation"><Link href="/#how-it-works">How it works</Link><Link href="/#blueprints">Blueprints</Link><Link href="/pricing">Pricing</Link></nav>
    <div><Link href="/login" className="sla-public-signin">Sign in</Link><Action href="/login?mode=signup" icon={false}>Get started</Action></div>
  </div></header>;
}
