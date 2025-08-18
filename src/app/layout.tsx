// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import LayoutClientWrapper from "@/components/LayoutClientWrapper";
import Footer from "@/components/Footer";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sarmad Blog",
  description: "Tutorial‑style platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-gray-900 min-h-screen flex flex-col`}>
        <header className="bg-gray-100 p-4 border-b">
          <h1 className="text-xl font-bold">Sarmad Blog</h1>
          <script src="https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js"></script>
        </header>
        <LayoutClientWrapper>{children}</LayoutClientWrapper>
           <Footer />
      </body>
    </html>
  );
}
