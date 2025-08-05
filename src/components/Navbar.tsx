import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="w-full bg-blue-600 text-white px-6 py-4 shadow">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          Sarmad
        </Link>
        <div className="space-x-4">
          <Link href="/categories">Categories</Link>
          <Link href="/about">About</Link>
        </div>
      </div>
    </nav>
  );
}
