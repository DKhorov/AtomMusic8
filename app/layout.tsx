import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import MainLayout from "./components/MainLayout";
import "./globals.css";

const benzin = localFont({
  variable: "--font-benzin",
  display: "swap",
  src: [
    { path: "./fonts/benzin-medium.ttf", weight: "400", style: "normal" },
    { path: "./fonts/benzin-medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/benzin-bold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/benzin-bold.ttf", weight: "700", style: "normal" },
    { path: "./fonts/benzin-bold.ttf", weight: "800", style: "normal" },
    { path: "./fonts/benzin-bold.ttf", weight: "900", style: "normal" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://music.atomglide.com"),
  title: {
    default: "AtomGlide Music — Пользовательская медиатека и плеер",
    template: "%s · AtomGlide Music",
  },
  description:
    "AtomGlide Music — пользовательская медиатека, поток треков, плейлисты и синхронизированные субтитры.",
  applicationName: "AtomGlide Music",
  keywords: [
    "AtomGlide Music",
    "AtomGlide",
    "музыкальный плеер",
    "медиатека",
    "субтитры",
    "плейлисты",
  ],
  authors: [{ name: "AtomGlide Labs" }],
  creator: "AtomGlide Labs",
  icons: {
    icon: [{ url: "/7.png", type: "image/png" }],
    shortcut: [{ url: "/7.png", type: "image/png" }],
    apple: [{ url: "/7.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "https://music.atomglide.com",
    siteName: "AtomGlide Music",
    title: "AtomGlide Music — Пользовательская медиатека и плеер",
    description:
      "Пользовательская медиатека, поток треков, плейлисты и синхронизированные субтитры.",
    images: [
      {
        url: "/7.png",
        width: 512,
        height: 512,
        alt: "AtomGlide Music",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "AtomGlide Music",
    description:
      "Пользовательская медиатека, поток треков, плейлисты и синхронизированные субтитры.",
    images: ["/7.png"],
  },
  appleWebApp: {
    capable: true,
    title: "AtomGlide Music",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#121212",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${benzin.variable} ${benzin.className}`}>
      <head>
        <link rel="preconnect" href="https://atomglide.of.by" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://atomglide.of.by" />
      </head>
      <body>
        <AppRouterCacheProvider options={{ key: 'mui' }}>
          <MainLayout>{children}</MainLayout>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
