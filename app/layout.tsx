import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { SolanaProvider } from "@/components/providers/solana-provider";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DeFi Terminal",
  description: "Interactive DeFi frontend with hardcoded state and motion-rich UI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${plexMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[var(--bg)] text-[var(--text)] font-sans">
        <SolanaProvider>
          <AppShell>{children}</AppShell>
        </SolanaProvider>
      </body>
    </html>
  );
}
