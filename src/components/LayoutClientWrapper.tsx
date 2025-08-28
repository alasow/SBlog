"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import CategoryBar from "./CategoryBar";
import Sidebar from "./Sidebar";
import { MenuIcon, XIcon } from "lucide-react";
import Header  from "@/components/Header"

export default function LayoutClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
   const pathname = usePathname();
   function resetToHome() {
  setSelectedCategory(null);
}
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
// Reset selectedCategory when going to home page
  useEffect(() => {
    if (pathname === "/") {
      setSelectedCategory(null);
    }
  }, [pathname]);
    const isLandingPage = !selectedCategory;
  return (
    <>
    <Header resetCategory={resetToHome} />
      {/* Always show category buttons */}
      {/* <CategoryBar onSelect={(id) => setSelectedCategory(id)} /> */}
<CategoryBar
  selectedCategory={selectedCategory}
  onSelect={(id) => setSelectedCategory(id)}
/>
      {/* If NO category is selected → show landing content only */}
      {!selectedCategory ? (
<div className="px-4 md:px-12 py-10">
  <div className="text-center">
    <h1 className="text-3xl font-bold mb-4">Welcome to Sarmad Blog</h1>
    <p className="text-gray-600">
      Select a subject from the menu above to start exploring lessons.
    </p>
  </div>
</div>

      ) : (
        <>
          {/* Mobile Menu Toggle Button */}
          <div className="md:hidden flex justify-between items-center px-4 py-2 bg-white shadow">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="text-gray-700 focus:outline-none"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold">Lessons</h2>
          </div>

          {/* Mobile Sidebar Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-40 flex">
              {/* Overlay */}
              <div
                className="fixed inset-0 bg-black bg-opacity-10"
                onClick={() => setMobileMenuOpen(false)}
              ></div>

              {/* Sidebar Drawer */}
              <div className="relative z-50 w-64 bg-white shadow-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold">Topics</h2>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-gray-700"
                  >
                    <XIcon className="w-5 h-5" />
                  </button>
                </div>
                <Sidebar selectedCategory={selectedCategory} />
              </div>
            </div>
          )}

          {/* Main Layout */}
          <div className="px-4 md:px-12 pb-20">
            <div className="grid grid-cols-1 md:grid-cols-[19rem_1fr_0.25fr] max-w-[100vw] py-6 gap-4">
              {/* Sidebar - Desktop */}
              <aside className="hidden md:block">
                <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto bg-white shadow-lg border border-gray-300 rounded-r-md p-4">
                  <Sidebar selectedCategory={selectedCategory} />
                </div>
              </aside>

              {/* Main Content */}
              <main className="bg-white shadow-lg border border-gray-300 rounded-md min-h-[70vh] p-6 mx-4 md:mx-8">
                {children}
              </main>

              {/* Right Aside - Spacer */}
              <aside
                className="hidden lg:block h-fit shadow-lg border border-gray-300 rounded-l-md"
                aria-hidden="true"
              ></aside>
            </div>
          </div>
        </>
      )}
    </>
  );
}
