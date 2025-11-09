import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hirebuddy Mailbox Activation",
  description:
    "Showcasing how Hirebuddy provisions dedicated mailboxes for every candidate to power AI recruiter outreach.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[color:var(--hb-background)] text-hb-text antialiased`}>{children}</body>
    </html>
  );
}
