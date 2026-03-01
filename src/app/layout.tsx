import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Playfair_Display, Crimson_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// next/font loads fonts at build time — zero CLS, no render-blocking requests
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight:  ["700", "900"],
  style:   ["normal", "italic"],
  variable:"--font-playfair",
  display: "swap",
});

const crimson = Crimson_Pro({
  subsets: ["latin"],
  weight:  ["300", "400", "600"],
  style:   ["normal", "italic"],
  variable:"--font-crimson",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight:  ["400", "500", "600"],
  variable:"--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title:       "Campus Rumor Buster",
  description: "Truth · Accountability · Campus — investigative journalism platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorBackground:      "#0f0f0f",
          colorInputBackground: "#161616",
          colorInputText:       "#ede8df",
          colorText:            "#ede8df",
          colorTextSecondary:   "#9a9388",
          colorPrimary:         "#d4920a",
          colorDanger:          "#ef4444",
          borderRadius:         "1px",
          fontFamily:           "var(--font-crimson), Georgia, serif",
          fontFamilyButtons:    "var(--font-jetbrains), monospace",
        },
        layout: {
          socialButtonsVariant:  "blockButton",
          socialButtonsPlacement:"top",
        },
      }}
    >
      <html
        lang="en"
        className={`${playfair.variable} ${crimson.variable} ${jetbrains.variable}`}
      >
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}