import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Groq chat",
  description: "Chat interface with a real AI API, with token usage metrics.",
};

export const viewport: Viewport = {
  themeColor: "#f5f7f8",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} bg-background antialiased`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
