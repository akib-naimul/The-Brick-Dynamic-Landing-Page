import { Fraunces, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "THE BRICK — Some products you use. This one you unleash.",
  description:
    "An edition of 10,000. Forged in fire, owned by empires. The world's most uncompromising object. Pick it up. Throw it.",
  metadataBase: new URL("https://thebrick.example"),
  openGraph: {
    title: "THE BRICK",
    description: "Some products you use. This one you unleash.",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#0E0C0B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${grotesk.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
