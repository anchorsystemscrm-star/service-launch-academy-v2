import type { Metadata, Viewport } from "next";

import "./globals.css";
import "./design.css";

import { appearanceBoot } from "@/utils/appearance";
import { AppShell } from "@/components/AppShell";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  title: "Service Launch Academy",
  icons: { icon: { url: "/brand/service-launch-mark.svg", type: "image/svg+xml" } },
  description: "A guided workspace for launching and growing a service business."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceBoot }} />
      </head>
      <body className="min-h-screen max-w-full overflow-x-hidden antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
