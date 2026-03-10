import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import 'leaflet/dist/leaflet.css';

const outfit = Outfit({
  variable: "--font-app",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Glitz Master",
  description:
    "Panel administratif pour la gestion des accès aux écoles et les paiments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${outfit.variable} antialiased font-sans`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
