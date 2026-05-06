import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PayGate — Payment Gateway",
  description: "Secure payment gateway demonstration built with Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
