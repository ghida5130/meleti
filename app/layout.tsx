import type { Metadata, Viewport } from "next";
import "./tailwind.css";
import "./globals.scss";
import { quoteFont, suit } from "@/lib/fonts";

// providers
import { QueryProvider } from "@/providers/queryProvider";
import StoreProvider from "@/providers/storeProvider";

// components
import SessionInitializer from "@/components/auth/sessionInitializer";
import AgentationDevTools from "@/components/agentationDevTools";

export const metadata: Metadata = {
  title: "Meleti - 나만의 모바일 서재",
  description: "나만의 서재를 만들고 독서를 시작해보세요.",
  metadataBase: new URL("https://meleti-sigma.vercel.app"),
  icons: {
    icon: [
      { url: "/icons/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${suit.className} ${quoteFont.variable}`}>
      <body>
        <StoreProvider>
          <SessionInitializer />
          <QueryProvider>{children}</QueryProvider>
        </StoreProvider>
        <AgentationDevTools />
      </body>
    </html>
  );
}
