// // src/app/layout.tsx
// import "./globals.css";
// import type { Metadata } from "next";
// import { Inter } from "next/font/google";
// import LayoutClientWrapper from "@/components/LayoutClientWrapper";
// import Footer from "@/components/Footer";

// import Link from "next/link";
// const inter = Inter({ subsets: ["latin"] });

// export const metadata: Metadata = {
//   title: "Sarmad Blog",
//   description: "Tutorial‑style platform",
// };
// <script src="https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js"></script>

// export default function RootLayout({ children }: { children: React.ReactNode }) {
//   return (
//     <html lang="en">
//       <body className={`${inter.className} bg-white text-gray-900 min-h-screen flex flex-col`}>
//         {/* <header className="bg-gray-100 p-4 border-b">
//          <Link href="/">
//     <h1 className="text-xl font-bold cursor-pointer">Sarmad Blog</h1>
//   </Link>
//           <script src="https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js"></script>
//         </header> */}
//         <LayoutClientWrapper>{children}</LayoutClientWrapper>
     
//            <Footer />
//       </body>
//     </html>
//   );
// }
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import ConditionalSiteFooter from "@/components/ConditionalSiteFooter";
import { Toaster } from "react-hot-toast";
import Providers from "./../components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sarmad Platform",
  description: "Tutorial-style platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-[#f8faff] text-gray-900 min-h-screen flex flex-col`}
      >
        <Providers>
          <main className="flex-grow">{children}</main>

          {/* ✅ Toasts available everywhere */}
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

          <ConditionalSiteFooter />
        </Providers>
      </body>
    </html>
  );
}
