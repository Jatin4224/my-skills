import type { Metadata } from "next";
import { Michroma } from "next/font/google";
import "./globals.css";
import "./reel-kit/reel-kit.css";

const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Reel Kit by Jatin",
  description:
    "18 Claude skills that turn a topic, a script or a voiceover into a finished 9:16 reel with voice, captions and music.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={michroma.variable}>
      <body>{children}</body>
    </html>
  );
}
