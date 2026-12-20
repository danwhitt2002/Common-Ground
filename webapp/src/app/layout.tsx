import type { Metadata, Viewport } from "next";
import { inter, instrumentSerif, architectsDaughter, caveat } from "@/fonts";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Common Ground",
  description:
    "Common Ground — a social club in Rio de Janeiro helping locals and nomads make friends through weekly events.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Common Ground",
  },
};

export const viewport: Viewport = {
  themeColor: "#102b82",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${architectsDaughter.variable} ${caveat.variable} h-full`}
    >
      <body className="min-h-full flex flex-col font-sans antialiased">
        <main className="flex-1 pb-20">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
