import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Ralahami · රාළහාමි — Sri Lanka Civic Companion",
  description:
    "No more wasted days at government offices. Trilingual AI civic companion with verified workflows, trap alerts, and live .gov.lk transparency.",
  manifest: "/manifest.json",
  icons: {
    icon: "/ralahami/ralahami-logo.jpg",
    apple: "/ralahami/ralahami-logo.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F3D3E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen civic-desk-bg antialiased">
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

