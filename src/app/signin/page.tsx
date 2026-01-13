import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

export default function SignInUnderConstruction() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8faff] px-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">

        {/* Illustration */}
        <div className="flex justify-center mb-6">
          <Image
            src="/illustrations/under_construction.svg"
            alt="Page under construction"
            width={260}
            height={200}
            priority
          />
        </div>

        {/* Title */}
        <h1 className="text-xl font-semibold text-gray-800 mb-2">
          This Page Is Being Built
        </h1>

        {/* Minimal Message */}
        <p className="text-gray-600 text-sm mb-6">
          Sign in will be available soon.
        </p>

        {/* Status Badge */}
        <div className="inline-block bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full mb-6">
          🚧 Under Construction
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <Link
            href="/lessons"
            className="text-blue-600 hover:underline text-sm"
          >
            Browse Lessons
          </Link>
        </div>
      </div>
    </div>
  );
}
