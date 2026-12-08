import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import { AppearanceProvider } from "@/lib/appearance";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: "Ralahami · රාළහාමි — Sri Lanka Civic Companion",
    template: "%s · Ralahami",
  },
  description:
    "Ask before you pay the bus fare. A trilingual civic desk for Sri Lankan government errands, with audited files and an honest unknown.",
  applicationName: "Ralahami",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Ralahami",
    statusBarStyle: "default",
  },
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
        <AppearanceProvider>
        <LanguageProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F3D3E] focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        {children}
        </LanguageProvider>
        </AppearanceProvider>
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

