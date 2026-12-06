import "leaflet/dist/leaflet.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Rajdhani, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import SplashScreen from "@/components/SplashScreen";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AiChatProvider } from "@/contexts/AiChatContext";
import AiChatWidget from "@/components/AiChatWidget";
import { Suspense } from "react";

const sourceSerif4 = Source_Serif_4({
  variable: "--font-source-serif-4",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Hercules Radar: Live Flight Tracking",
  description:
    "Live flight tracking over global airspace. The way of the future.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${rajdhani.variable} ${sourceSerif4.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  if (stored !== 'dark') {
                    document.documentElement.classList.add('light');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-[#0a0f1a]">
        {" "}
        <ThemeProvider>
          <AiChatProvider>
            <SplashScreen />
            <Suspense fallback={<div className="h-20" />}>
              <Navbar />
            </Suspense>
            <div className="pt-32 md:pt-20">{children}</div>
            <AiChatWidget />
          </AiChatProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}