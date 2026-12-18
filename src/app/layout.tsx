import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import { SupportProvider } from "@/components/SupportProvider";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-bricolage",
});
const text = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-public",
});

export const metadata: Metadata = {
  title: "NestIt — verified flats and flatmates in Gurugram",
  description:
    "Verified flats and flatmates in Gurugram. Every flat visited by us, full monthly cost shown up front, ₹0 brokerage.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <SupportProvider>{children}</SupportProvider>
      </body>
    </html>
  );
}
