import type { Metadata } from "next";
import { DexProvider } from "@/components/dex-provider";
import "./globals.css";
export const metadata: Metadata = {
  title: "Violet Dex — Pokémon Team Lab",
  description:
    "Explore the original 151. Build your six. Find your weaknesses.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <DexProvider>{children}</DexProvider>
      </body>
    </html>
  );
}
