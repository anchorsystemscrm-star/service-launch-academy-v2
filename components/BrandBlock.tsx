import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return <span className={`sla-brand-mark sla-brand-mark--new ${className}`} aria-hidden="true">
    {/* This fixed-size SVG is already optimized and does not need raster processing. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/brand/service-launch-mark.svg" alt="" width={40} height={40} />
  </span>;
}

export function BrandBlock({ href, className = "" }: { href: string; className?: string }) {
  return <Link href={href} className={`sla-brand ${className}`} aria-label="Service Launch Academy home">
    <BrandMark />
    <span className="sla-brand-word">Service Launch<span className="sla-brand-academy">Academy</span></span>
  </Link>;
}
