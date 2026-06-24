import "./globals.css";
import { Toaster } from "react-hot-toast";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://jsonlingo.com",
  ),

  title: {
    default: "JsonLingo",
    template: "%s | JsonLingo",
  },

  description:
    "Translate JSON files into multiple languages using AI. Built for developers, SaaS products, mobile apps, and i18n workflows.",

  keywords: [
    "json translator",
    "i18n",
    "localization",
    "translation",
    "json localization",
    "react i18n",
    "nextjs localization",
    "json language translator",
    "developer tools",
    "ai translation",
  ],

  authors: [
    {
      name: "Manish Jha",
    },
  ],

  creator: "Manish Jha",

  openGraph: {
    title: "JsonLingo",
    description:
      "AI-powered JSON localization platform for developers.",
    type: "website",
    siteName: "JsonLingo",
  },

  twitter: {
    card: "summary_large_image",
    title: "JsonLingo",
    description:
      "AI-powered JSON localization platform for developers.",
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
          }}
        />

        {children}
      </body>
    </html>
  );
}