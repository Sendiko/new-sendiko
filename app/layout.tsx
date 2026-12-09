import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import PublicShell from "@/components/PublicShell";
import Footer from "@/components/Footer";
import "./globals.css";

export const dynamic = "force-dynamic";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Rizky Sendiko | The Kotlin Specialist",
  description:
    "Mobile engineering portfolio and shipped app case studies by Rizky Sendiko, The Kotlin Specialist.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans selection:bg-[#4D2DB7] selection:text-white antialiased overflow-x-clip">
        <PublicShell footer={<Footer />}>{children}</PublicShell>
      </body>
    </html>
  );
}
