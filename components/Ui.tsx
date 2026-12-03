import Link from "next/link";
import type { ReactNode } from "react";

const paths = {
  logo: "M3 19 12 4l9 15H3zm5 0 4-7 4 7",
  home: "M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z",
  blueprint: "M4 4h16v16H4z M9 4v16 M9 10h11 M15 10v10",
  coach: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
  library: "M4 5h4v15H4z M11 5h3v15h-3z M18 5l3 14-3 .7-3-14z",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  chevron: "m9 6 6 6-6 6",
  check: "m5 12 4 4L19 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2",
  briefcase: "M3 7h18v13H3z M8 7V4h8v3 M3 12h18m-11 0v2h4v-2",
  chart: "M4 4v16h16 M8 15v-3m5 3V8m5 7V5",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z m-2 4 6 6",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3m-4 3v4",
  send: "m3 3 18 9-18 9 4-9-4-9zm4 9h14",
  filter: "M4 7h16M7 12h10m-7 5h4",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  logout: "M10 4H4v16h6m4-4 4-4-4-4m-5 4h9",
  eye: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  layers: "m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5M3 16l9 5 9-5",
  card: "M3 5h18v14H3zM3 10h18M7 15h4"
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

export function Action({ href, children, variant = "primary", icon = "arrow" }: {
  href: string; children: ReactNode; variant?: "primary" | "secondary" | "quiet"; icon?: IconName | false;
}) {
  const content = <>{children}{icon && <Icon name={icon} size={16} />}</>;
  const className = `sla-button sla-button--${variant}`;
  return href.startsWith("/api/") || href.startsWith("#")
    ? <a href={href} className={className}>{content}</a>
    : <Link href={href} className={className}>{content}</Link>;
}

export function ProgressBar({ value, label = "Progress" }: { value: number; label?: string }) {
  return <div className="sla-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{ width: `${value}%` }} /></div>;
}

export function PageHeading({ eyebrow, title, description, action }: {
  eyebrow?: string; title: string; description?: string; action?: ReactNode;
}) {
  return <header className="sla-page-heading"><div>{eyebrow && <p className="sla-eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="sla-muted">{description}</p>}</div>{action}</header>;
}
