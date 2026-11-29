import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-blue-900 text-white px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <Link href="/">
        <h1 className="text-2xl font-bold cursor-pointer">Sarmad Blog</h1>
      </Link>
      <ul className="flex space-x-6">
        <li>
          <Link href="/" className="hover:underline">
            Home
          </Link>
        </li>
        <li>
          <Link href="/categories" className="hover:underline">
            Categories
          </Link>
        </li>
        <li>
          <Link href="/courses" className="hover:underline">
            Courses
          </Link>
        </li>
        <li>
          <Link href="/my-courses" className="hover:underline">
            My Courses
          </Link>
        </li>
        <li>
          <Link href="/quizzes" className="hover:underline">
            Quizzes
          </Link>
        </li>
        <li>
          <Link href="/about" className="hover:underline">
            About
          </Link>
        </li>
      </ul>
    </nav>
  );
}
