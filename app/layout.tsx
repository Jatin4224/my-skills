import type { Metadata } from "next";
import { Inter, Michroma } from "next/font/google";
import "./globals.css";
import "./reel-kit/reel-kit.css";

const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin"],
});

// Michroma is a display face — it carries the headlines and the device readouts.
// Body copy, card descriptions and FAQ answers are set in this instead.
const inter = Inter({
  variable: "--font-text",
  subsets: ["latin"],
});

// TODO(jatin): set this to the real domain before sharing. Without it the OG image
// resolves against localhost and no social platform will be able to fetch it.
const SITE_URL = "https://REPLACE-ME.com";

const DESCRIPTION =
  "18 Claude skills that turn a topic, a script or a voiceover into a finished 9:16 reel with voice, captions and music.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Reel Kit by Jatin",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Reel Kit",
    url: "/",
    title: "Type a topic. Get a finished video reel.",
    description: "18 Claude skills. One slash command each. Hindi and English.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Reel Kit — 18 Claude skills for 9:16 video" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Type a topic. Get a finished video reel.",
    description: "18 Claude skills. One slash command each. Hindi and English.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${michroma.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
