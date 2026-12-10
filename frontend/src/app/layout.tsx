import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Lora } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import { AppearanceProvider } from "@/lib/appearance";
import { CivicBottomNav } from "@/components/CivicBottomNav";
import "./globals.css";

const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
});

const display = Lora({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: {
    default: "Ralahami · රාළහාමි — Sri Lanka Civic Companion",
    template: "%s · Ralahami",
  },
  description:
    "Check before you go. A day-to-day chat helper for government errands in Sri Lanka — save time and bus fare.",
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
  themeColor: "#0e4a3c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("ralahami-theme")||"system";var d=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=(t==="dark"||(t==="system"&&d))?"dark":"light";var x=localStorage.getItem("ralahami-text");if(x)document.documentElement.dataset.text=x;var m=localStorage.getItem("ralahami-motion");if(m)document.documentElement.dataset.motion=m;}catch(e){}})();`,
          }}
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen min-w-0 overflow-x-hidden civic-desk-bg antialiased">
        <AppearanceProvider>
        <LanguageProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0e4a3c] focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <CivicBottomNav />
        </LanguageProvider>
        </AppearanceProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
                    const urls = [location.origin + '/desk', location.origin + '/offline.html'];
                    document.querySelectorAll('script[src], link[rel="stylesheet"]').forEach((node) => {
                      const href = node.getAttribute('src') || node.getAttribute('href');
                      if (!href) return;
                      try { urls.push(new URL(href, location.origin).href); } catch (e) {}
                    });
                    reg.active && reg.active.postMessage({ type: 'CACHE_URLS', urls });
                  }).catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

