import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import CartHydration from "@/providers/CartHydration";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fashion | Men's & Women's Clothing",
    template: "%s | Fashion",
  },
  description:
    "Shop the latest in men's and women's fashion: shirts, dresses, jeans, jackets, ethnic wear and more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
        <CartHydration/>
      </body>
    </html>
  );
}
