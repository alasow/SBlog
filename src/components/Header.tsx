"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export default function Header({
  resetCategory,
}: {
  resetCategory: () => void;
}) {
  const router = useRouter();

  const handleHome = () => {
    resetCategory();
    router.push("/");
  };

  return (
    <header className="w-full overflow-x-hidden">
      {/* ===== TOP BLACK STRIP (Tutorialspoint style) ===== */}
      <div className="bg-black text-white text-sm">
        <div className="mx-auto max-w-screen-xl px-4 py-1 flex justify-between">
          <span className="opacity-80">
            Learn Smart. Learn Practical.
          </span>
          <span className="opacity-70 hidden sm:block">
            Sarmad Education Platform
          </span>
        </div>
      </div>

      {/* ===== MAIN HEADER ===== */}
      <div className="bg-white border-b shadow-sm">
        <div className="mx-auto max-w-screen-xl px-4">
          <div className="flex items-center justify-between gap-4 py-3">
            
            {/* Logo */}
            <button
              onClick={handleHome}
              className="text-xl font-bold text-gray-900 whitespace-nowrap"
            >
              Sarmad<span className="text-blue-600">.</span>
            </button>

            {/* Search (desktop only) */}
            <div className="hidden md:flex flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search tutorials..."
                  className="w-full pl-9 pr-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-4 text-sm">
              <Link
                href="/about"
                className="text-gray-700 hover:text-blue-600"
              >
                About
              </Link>
              <Link
                href="/signin"
                className="text-gray-700 hover:text-blue-600"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
