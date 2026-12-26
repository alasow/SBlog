"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Menu, X } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";

export default function MarketingLayout({
  children,
  fullWidthContent = false,
}: {
  children: React.ReactNode;
  fullWidthContent?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 🔹 Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-[#f8faff] flex flex-col">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-[#373dbb] shadow-sm" ref={menuRef}>
        <div className="mx-auto flex min-h-[62px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
          <SarmadLogo variant="dark" />

          {/* Desktop Menu */}
          <div className="hidden h-10 items-center gap-6 md:flex">
            <Link href="/open-courses" className="inline-flex h-10 items-center whitespace-nowrap text-[13px] font-medium text-white/90 hover:text-white">Free courses</Link>
            <Link href="/pricing" className="inline-flex h-10 items-center whitespace-nowrap text-[13px] font-medium leading-none text-white/90 hover:text-white">Pricing</Link>
            <Link href="/about" className="inline-flex h-10 items-center whitespace-nowrap text-[13px] font-medium leading-none text-white/90 hover:text-white">About</Link>
            <Link href="/login" className="inline-flex h-10 items-center whitespace-nowrap text-[13px] font-medium leading-none text-white hover:text-white">
              Sign In
            </Link>
            <Link href="/courses" className="inline-flex min-h-9 items-center whitespace-nowrap rounded bg-white px-3.5 text-[13px] font-semibold text-[#373dbb] transition-colors hover:bg-[#eef0ff]">Get started</Link>
          </div>

          {/* Mobile Right Section */}
          <div className="md:hidden flex items-center gap-4">
            {/* Sign In always visible */}
            <Link
              href="/login"
              className="font-medium whitespace-nowrap text-white"
            >
              Sign In
            </Link>

            {/* Hamburger */}
           <button
  onClick={() => setOpen((prev) => !prev)}
  className="rounded-md p-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
  aria-label={open ? "Close menu" : "Open menu"}
  aria-expanded={open}
  aria-controls="marketing-mobile-menu"
>
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
       
{open && (
  <div id="marketing-mobile-menu" className="relative z-10 border-t border-white/15 bg-[#eef0ff] shadow-md md:hidden">
    <div className="flex flex-col px-6 py-4 space-y-4">
      <Link href="/open-courses" onClick={() => setOpen(false)} className="font-medium text-slate-800 hover:text-[#373dbb]">Free courses</Link>
      <Link
        href="/pricing"
        onClick={() => setOpen(false)}
        className="font-medium text-slate-800 hover:text-[#373dbb]"
      >
        Pricing
      </Link>
      <Link
        href="/about"
        onClick={() => setOpen(false)}
        className="font-medium text-slate-800 hover:text-[#373dbb]"
      >
        About
      </Link>
      <Link href="/courses" onClick={() => setOpen(false)} className="inline-flex min-h-10 items-center justify-center rounded bg-[#373dbb] px-4 text-sm font-semibold text-white hover:bg-[#2e34a4]">Get started</Link>
    </div>
  </div>
)}
      </nav>

      {/* Page Content */}
      <main className={fullWidthContent ? "w-full flex-1" : "flex-grow flex flex-col items-center justify-center px-6 py-12"}>
        {children}
      </main>
    </div>
  );
}
