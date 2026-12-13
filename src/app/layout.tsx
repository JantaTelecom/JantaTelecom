import type { Metadata } from "next";
import { PublicCmsRealtimeSync } from "@/components/PublicCmsRealtimeSync";
import "./globals.css";

export const metadata: Metadata = {
  title: "Janta Telecom | Documentation & Government Services Centre",
  description:
    "Janta Telecom Mumbai helps with Voter ID, Driving Licence, e-Shram, Ayushman ID, Aadhaar updates, business licences, Marriage Certificate, PAN and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-[#f6fbf8] text-[#0f2419]">
        <PublicCmsRealtimeSync />
        {children}
      </body>
    </html>
  );
}
