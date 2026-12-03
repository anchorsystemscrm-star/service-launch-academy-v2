import Link from "next/link";

import { Icon } from "./Ui";

export function BrandBlock({ href, className = "" }: { href: string; className?: string }) {
  return (
    <Link href={href} className={`sla-brand ${className}`} aria-label="Service Launch Academy home">
      <span className="sla-brand-mark"><Icon name="logo" size={22} /></span>
      <span>Service Launch<span className="sla-brand-academy">Academy</span></span>
    </Link>
  );
}
