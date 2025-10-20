import Link from "next/link";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8faff] flex flex-col">
      {/* Top Navigation */}
      <nav className="flex justify-between items-center px-6 py-4 bg-white shadow-md sticky top-0 z-50">
         <Link href="/" className="text-2xl font-bold text-blue-600 hover:text-blue-800">
            Sarmad Platform
          </Link>
        <div className="flex gap-6">
                     {/* ✅ New Lessons link */}
            <Link href="/lessons" className="text-gray-700 hover:text-blue-600 font-medium">
              Lessons
            </Link>
          <Link href="/pricing" className="text-gray-700 hover:text-blue-600 font-medium">
            Pricing
          </Link>
          <Link href="/about" className="text-gray-700 hover:text-blue-600 font-medium">
            About
          </Link>
          <Link href="/signin" className="text-gray-700 hover:text-blue-600 font-medium">
            Sign In
          </Link>


        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12">
        {children}
      </main>
    </div>
  );
}
