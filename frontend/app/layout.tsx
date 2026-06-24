import "./globals.css";
import { Toaster } from "react-hot-toast";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://jsonlingo.vercel.app"),

  title: {
    default: "JsonLingo - AI JSON Translation Platform",
    template: "%s | JsonLingo",
  },

  description:
    "Translate JSON files into multiple languages using AI. Built for React, Next.js, Flutter, Android, iOS, SaaS products, and internationalization workflows.",

  applicationName: "JsonLingo",

  keywords: [
    "json translator",
    "json translation",
    "ai translator",
    "json localization",
    "i18n",
    "localization",
    "translation management",
    "react i18n",
    "nextjs i18n",
    "flutter localization",
    "mobile app translation",
    "json language converter",
    "ai localization",
    "developer tools",
    "saas localization",
    "internationalization",
    "json multilingual",
    "translate json",
    "ai json translator",
  ],

  authors: [
    {
      name: "Manish Jha",
    },
  ],

  creator: "Manish Jha",

  publisher: "JsonLingo",

  category: "Developer Tools",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  alternates: {
    canonical: "https://jsonlingo.vercel.app",
  },

  openGraph: {
    title: "JsonLingo - AI JSON Translation Platform",

    description:
      "Translate JSON files into multiple languages instantly using AI. Perfect for React, Next.js, Flutter, SaaS and mobile applications.",

    url: "https://jsonlingo.vercel.app",

    siteName: "JsonLingo",

    locale: "en_US",

    type: "website",
  },

  twitter: {
    card: "summary_large_image",

    title: "JsonLingo - AI JSON Translation Platform",

    description: "AI-powered JSON localization for developers and SaaS teams.",

    
  },

  // icons: {
  //   icon: [
  //     {
  //       url: "https://www.istockphoto.com/photo/json-document-file-sign-3d-render-concept-for-mobile-application-gm1425207416-469736001?utm_source=unsplash&utm_medium=affiliate&utm_campaign=srp_photos_bottom&utm_content=https%3A%2F%2Funsplash.com%2Fs%2Fphotos%2Fjson&utm_term=json%3A%3A%3A%3A3cbf4cc9-1b9e-4710-9c26-804a42aace26",
  //     },
  //   ],

  //   shortcut:
  //     "https://www.istockphoto.com/photo/json-document-file-sign-3d-render-concept-for-mobile-application-gm1425207416-469736001?utm_source=unsplash&utm_medium=affiliate&utm_campaign=srp_photos_bottom&utm_content=https%3A%2F%2Funsplash.com%2Fs%2Fphotos%2Fjson&utm_term=json%3A%3A%3A%3A3cbf4cc9-1b9e-4710-9c26-804a42aace26",

  //   apple:
  //     "https://www.istockphoto.com/photo/json-document-file-sign-3d-render-concept-for-mobile-application-gm1425207416-469736001?utm_source=unsplash&utm_medium=affiliate&utm_campaign=srp_photos_bottom&utm_content=https%3A%2F%2Funsplash.com%2Fs%2Fphotos%2Fjson&utm_term=json%3A%3A%3A%3A3cbf4cc9-1b9e-4710-9c26-804a42aace26",
  // },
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
