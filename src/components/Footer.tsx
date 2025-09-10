// src/components/Footer.tsx
import Link from "next/link";
export default function Footer() {
  return (
<footer className="fixed bottom-0 left-0 w-full bg-black text-white py-4 z-50 shadow-inner relative">
      {/* Centered copyright */}
      <p className="text-sm text-center">
        &copy; {new Date().getFullYear()} Sarmad Blog. All rights reserved.
      </p>

      {/* Right side links */}
      <div className="absolute right-6 top-1/2 transform -translate-y-1/2 flex gap-6 min-w-[180px]">
        <Link href="/about" className="hover:text-white whitespace-nowrap">About</Link>
        <Link href="/contact" className="hover:text-white whitespace-nowrap">Contact</Link>
        <Link href="/privacy" className="hover:text-white whitespace-nowrap">Privacy Policy</Link>
      </div>
    </footer>





  );
}
