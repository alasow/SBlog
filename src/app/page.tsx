import MarketingLayout from "@/components/MarketingLayout";
import Link from "next/link";

export default function HomePage() {
  return (
    <MarketingLayout>
     <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
     <section className="relative bg-gradient-to-r from-blue-50/60 via-white/30 to-blue-100/60 py-20 backdrop-blur-md">
  <div className="container mx-auto px-6 lg:px-12 text-center lg:text-left flex flex-col lg:flex-row items-center gap-12">
    
    {/* Text Content */}
    <div className="flex-1 bg-white/20 backdrop-blur-sm p-6 rounded-2xl shadow-lg">
      <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
        Learn Smarter with <span className="text-blue-600">Sarmad Blog</span>
      </h1>
      <p className="mt-6 text-lg text-gray-700 max-w-lg">
        Explore tutorials, lessons, and guides across multiple subjects — designed 
        to make learning interactive, simple, and fun.
      </p>
      <div className="mt-6 flex gap-4 justify-center lg:justify-start">
        <Link
          href="/lessons"
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700"
        >
          Get Started
        </Link>
        <Link
          href="/about"
          className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
        >
          Learn More
        </Link>
      </div>
    </div>

    {/* Illustration */}
    <div className="flex-1 bg-white/20 backdrop-blur-sm p-6 rounded-2xl shadow-lg">
      <img
        src="/images/hero-illustration.svg"
        alt="Learning Illustration"
        className="w-full max-w-lg mx-auto"
      />
    </div>

  </div>
</section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900">Why Choose Sarmad?</h2>
          <p className="mt-4 text-gray-600">We make learning structured, visual, and easy to follow.</p>
          <div className="mt-12 grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-gray-50 rounded-xl shadow hover:shadow-md transition">
              <h3 className="text-xl font-semibold text-blue-600">Structured Lessons</h3>
              <p className="mt-2 text-gray-600">
                Organized categories and topics with clear navigation.
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl shadow hover:shadow-md transition">
              <h3 className="text-xl font-semibold text-blue-600">Interactive Content</h3>
              <p className="mt-2 text-gray-600">
                Code editors, charts, and visuals to help you practice as you learn.
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl shadow hover:shadow-md transition">
              <h3 className="text-xl font-semibold text-blue-600">Always Free</h3>
              <p className="mt-2 text-gray-600">
                Knowledge should be accessible to everyone — forever free.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Course Previews */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6 lg:px-12">
          <h2 className="text-3xl font-bold text-gray-900 text-center">Explore Categories</h2>
          <div className="mt-12 grid md:grid-cols-3 gap-8">
            {["Python Basics", "Web Development", "Data Science"].map((title, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-xl shadow hover:shadow-md transition"
              >
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-gray-600">
                  Learn step by step with structured lessons and practical examples.
                </p>
                <Link
                  href={`/categories/${title.toLowerCase().replace(" ", "-")}`}
                  className="mt-4 inline-block text-blue-600 font-semibold hover:underline"
                >
                  Start Learning →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900">What Students Say</h2>
          <div className="mt-12 grid md:grid-cols-2 gap-8">
            <div className="p-6 bg-gray-50 rounded-xl shadow">
              <p className="text-gray-600">“Sarmad Blog makes it so easy to understand complex topics. The visuals are amazing!”</p>
              <h4 className="mt-4 font-semibold">— Amina, University Student</h4>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl shadow">
              <p className="text-gray-600">“I love the structured categories and interactive examples. It feels like W3Schools but smarter.”</p>
              <h4 className="mt-4 font-semibold">— Mohamed, Developer</h4>
            </div>
          </div>
        </div>
      </section>

     
    </div>
    </MarketingLayout>
  );
}
