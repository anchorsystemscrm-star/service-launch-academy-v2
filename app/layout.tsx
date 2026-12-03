import type { Metadata, Viewport } from "next";

import "./globals.css";
import "./design.css";

import { AppShell } from "@/components/AppShell";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f8f7f3" };

export const metadata: Metadata = {
  title: "Service Launch Academy",
  description: "A guided workspace for launching and growing a service business."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" >
      <body className="min-h-screen max-w-full overflow-x-hidden antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
