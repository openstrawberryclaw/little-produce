import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Little Produce",
  description:
    "Weekly pregnancy weight comparisons using your choice of fruit or vegetable.",
  applicationName: "Little Produce",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Little Produce",
    statusBarStyle: "default",
  },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff8ef",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
