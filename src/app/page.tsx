"use client";

import MarketingLayout from "@/components/MarketingLayout";
import { useEffect, useState } from "react";
import Link from "next/link";
import TestimonialCarousel from "@/components/TestimonialCarousel";
const testimonials = [
  { initial: "A", name: "Amina", role: "University Student", text: "Sarmad Blog makes complex topics easy and fun!", gradient: "from-purple-500 to-pink-400" },
  { initial: "M", name: "Mohamed", role: "Developer", text: "Interactive examples make learning enjoyable and effective.", gradient: "from-indigo-500 to-blue-400" },
  { initial: "H", name: "Hassan", role: "Tech Enthusiast", text: "The lessons are short, visual, and easy to follow.", gradient: "from-pink-500 to-orange-400" },
  { initial: "F", name: "Fatima", role: "Junior Developer", text: "Sarmad’s lessons fit perfectly into my coding practice routine.", gradient: "from-green-500 to-teal-400" },
];

export default function HomePage() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const testimonial = testimonials[index];

  return (
    <MarketingLayout>
      <div className="flex flex-col w-full">

        {/* Hero Section */}
        <section className="relative w-full bg-gradient-to-r from-blue-50/60 via-white/30 to-blue-100/60 backdrop-blur-md py-20">
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-50/60 via-white/30 to-blue-100/60"></div>
          <div className="flex flex-col lg:flex-row items-center gap-12 w-full px-6 lg:px-12 max-w-7xl mx-auto">
            <div className="flex-1 text-center lg:text-left">
              <h1 className="text-3xl md:text-5xl font-bold leading-tight text-gray-900/90">
                Learn Smarter, Faster
              </h1>
              <p className="mt-4 text-lg md:text-xl max-w-md mx-auto lg:mx-0 text-gray-700/90">
                Bite-sized lessons to upgrade your skills.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/lessons"
                  className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 text-center"
                >
                  Get Started
                </Link>
                <Link
                  href="/about"
                  className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 text-center"
                >
                  Learn More
                </Link>
              </div>
            </div>

            <div className="flex-1 mt-8 lg:mt-0 flex justify-center">
              <img
                src="/hero.png"
                alt="Learning Illustration"
                className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 w-full bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Sarmad?</h2>
            <p className="mt-4 text-gray-600">We make learning structured, visual, and easy to follow.</p>
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { title: "Structured Lessons", desc: "Organized categories and topics with clear navigation." },
                { title: "Interactive Content", desc: "Code editors, charts, and visuals to help you practice as you learn." },
                { title: "Always Free", desc: "Knowledge should be accessible to everyone — forever free." },
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gray-50 rounded-xl shadow hover:shadow-md transition flex flex-col h-full">
                  <h3 className="text-xl font-semibold text-blue-600">{feature.title}</h3>
                  <p className="mt-2 text-gray-600 flex-1">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16 bg-[#fff2e9] w-full">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Explore Categories</h2>
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {["Python Basics", "Web Development", "Data Science"].map((title, i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow hover:shadow-md transition flex flex-col h-full">
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-gray-600 flex-1">
                    Learn step by step with structured lessons and practical examples.
                  </p>
                  <Link
                    href={`/categories/${title.toLowerCase().replace(" ", "-")}`}
                    className="mt-4 text-blue-600 font-semibold hover:underline"
                  >
                    Start Learning →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
       <TestimonialCarousel />

      </div>
    </MarketingLayout>
  );
}
