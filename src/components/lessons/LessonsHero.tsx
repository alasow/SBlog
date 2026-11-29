import Link from "next/link";

export default function LessonsHero() {
  return (
    <section className="bg-white border rounded-lg p-6 md:p-10">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
        Learn Skills That Matter
      </h1>
      <p className="mt-3 text-gray-600 max-w-3xl">
        Free, structured tutorials designed for students and professionals.
      </p>

      <div className="mt-6 flex gap-3">
        <Link href="/library" className="bg-blue-600 text-white px-6 py-2 rounded-md font-semibold">
          Browse Library
        </Link>
        <Link href="/courses" className="border px-6 py-2 rounded-md font-semibold">
          View Courses
        </Link>
      </div>
    </section>
  );
}
