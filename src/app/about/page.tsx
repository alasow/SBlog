import MarketingLayout from "@/components/MarketingLayout";
import Image from "next/image";
import { MapPin, Target, Eye } from "lucide-react";

export default function AboutPage() {
  return (
    <MarketingLayout>
      {/* ================= HERO SECTION ================= */}
    <section className="text-center px-6 pt-6 pb-20 max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Sarmad Platform
        </h1>
        <p className="text-gray-700 max-w-2xl mx-auto mb-8">
          Sarmad is a modern learning platform designed to make knowledge 
          accessible, interactive, and enjoyable for Somali students worldwide.
        </p>

        {/* Illustration */}
        <div className="flex justify-center">
          <Image
            src="/illustrations/learning.jpg"
            alt="Learning illustration"
            width={520}
            height={360}
            priority
            className="rounded-2xl shadow-lg"
          />
        </div>
      </section>

      {/* ================= VISION & OBJECTIVES ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Vision */}
          <div className="rounded-2xl border shadow-md p-8 hover:shadow-lg transition">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
                <Eye size={28} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Our Vision</h2>
            </div>

            <ul className="space-y-4 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                <span>
                  <strong className="text-gray-900">
                    Trusted Knowledge Hub
                  </strong>{" "}
                  – A reliable learning destination for Somali students
                  worldwide.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                <span>
                  <strong className="text-gray-900">
                    Theory to Practice
                  </strong>{" "}
                  – Connecting academic learning with real-world skills.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                <span>
                  <strong className="text-gray-900">
                    Lifelong Learning
                  </strong>{" "}
                  – Supporting learners at every career stage.
                </span>
              </li>
            </ul>
          </div>

          {/* Objectives */}
          <div className="rounded-2xl border shadow-md p-8 hover:shadow-lg transition">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-green-100 text-green-600 p-3 rounded-full">
                <Target size={28} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Our Objectives
              </h2>
            </div>

            <ul className="space-y-4 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-green-500" />
                <span>
                  <strong className="text-gray-900">
                    Structured Lessons
                  </strong>{" "}
                  – Clear, step-by-step learning paths.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-green-500" />
                <span>
                  <strong className="text-gray-900">
                    Hands-on Learning
                  </strong>{" "}
                  – Practice-driven education with real examples.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-green-500" />
                <span>
                  <strong className="text-gray-900">
                    Career-Ready Skills
                  </strong>{" "}
                  – Skills aligned with real job markets.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-green-500" />
                <span>
                  <strong className="text-gray-900">
                    Community Growth
                  </strong>{" "}
                  – Learning together through collaboration.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================= LOCATION & MAP ================= */}
      <section className="py-20 bg-[#f8faff]">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Our Headquarters
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Address Card */}
            <div className="bg-white rounded-2xl shadow-lg border p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-purple-100 text-purple-600 p-3 rounded-full">
                  <MapPin size={26} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">
                  Sarmad Learning Center
                </h3>
              </div>

              <div className="space-y-5 text-gray-700">
                <div className="flex items-start gap-3">
                  <MapPin className="text-purple-500 mt-1" size={20} />
                  <div>
                    <p className="font-medium text-gray-900">Address</p>
                    <p>Mogadishu, Somalia</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-purple-500 mt-1">@</span>
                  <div>
                    <p className="font-medium text-gray-900">Email</p>
                    <p>info@sarmadplatform.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-purple-500 mt-1">☎</span>
                  <div>
                    <p className="font-medium text-gray-900">Phone</p>
                    <p>+252 61 1234567</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Map */}
            <div className="rounded-2xl overflow-hidden shadow-md">
              <iframe
                title="Sarmad Headquarters Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3859.8026910944295!2d45.343105!3d2.046974!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMsKwMDInMjAuMiJOIDQ1wrAyMCcyOS4yIkU!5e0!3m2!1sen!2s!4v1695450000000!5m2!1sen!2s"
                width="100%"
                height="320"
                loading="lazy"
                className="border-0"
              />
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
