"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header({ resetCategory }: { resetCategory: () => void }) {
  const router = useRouter();

  const handleClick = () => {
    resetCategory();   // clears highlight + shows welcome page
    router.push("/");  // go home
  };

  return (
    <header className="bg-gray-100 p-4 border-b">
      <h1
        className="text-xl font-bold cursor-pointer"
        onClick={handleClick}
      >
        Sarmad Blog
      </h1>
    </header>
  );
}
