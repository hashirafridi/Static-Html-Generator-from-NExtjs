import { Outfit, Source_Sans_3 } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: {
    default: "Engine Finders",
    template: "%s",
  },
  description: "Brand–city engine comparison pages",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${outfit.variable} ${sourceSans.variable}`}>
      <body>
        {children}
        {/* Same VRM lookup + /form/form redirect as index.html hero */}
        <Script src="/asset/hero-logic.v2.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
