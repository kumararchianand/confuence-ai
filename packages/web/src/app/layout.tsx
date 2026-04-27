import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Confluence AI Assistant",
  description: "Chat with your Confluence documentation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
