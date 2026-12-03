import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SolarMonitor",
  description: "Solar imagery and NOAA active regions",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
