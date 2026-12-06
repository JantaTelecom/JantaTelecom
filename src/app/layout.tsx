import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Janta Telecom | Online PAN Card & Documentation Service Centre",
  description:
    "Apply online for New PAN Card, PAN Correction, Reprint, and Documentation Services with Janta Telecom Mumbai. Upload documents, pay online, track Order ID, and download acknowledgement slip.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f6fbf8] text-[#0f2419]">
        {children}
      </body>
    </html>
  );
}
