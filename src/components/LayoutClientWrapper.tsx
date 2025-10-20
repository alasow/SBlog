"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import CategoryBar from "./CategoryBar";
import Sidebar from "./Sidebar";
import { MenuIcon, XIcon } from "lucide-react";
import Header from "@/components/Header";
import FeedbackForm from "@/components/FeedbackForm";
import { BookOpen, GraduationCap, Code } from "lucide-react";
import Slider from "@/components/Slider"; // make sure the path matches your structure
import TableOfContents from "@/components/TableOfContents"; // make sure the path matches your structure

export default function LayoutClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function resetToHome() {
    setSelectedCategory(null);
  }

  useEffect(() => {
    if (pathname === "/") setSelectedCategory(null);
  }, [pathname]);

  const isLandingPage = !selectedCategory;
  const isHomePage = pathname === "/";
  const segments = pathname.split("/").filter(Boolean);
  const isLessonPage = segments.length >= 3;

  return (
    <>
      {/* ✅ Fixed Top Header + Category Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md border-b border-gray-200">
        <Header resetCategory={resetToHome} />
        <div className="border-t border-gray-100">
          <CategoryBar
            selectedCategory={selectedCategory}
            onSelect={(id) => setSelectedCategory(id)}
          />
        </div>
      </div>

      {/* ✅ Add top padding so content starts below fixed header */}
      <div className="pt-[8rem] md:pt-[7rem]">
        {isLandingPage ? (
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
            {/* Mobile Menu Button */}
            <div className="md:hidden flex justify-between items-center px-4 py-2 bg-white shadow-sm sticky top-[7rem] z-40">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="text-gray-700 focus:outline-none"
              >
                <MenuIcon className="w-6 h-6" />
              </button>
              <h2 className="text-lg font-semibold">Lessons</h2>
            </div>

            {/* Mobile Sidebar */}
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-40 flex">
                <div
                  className="fixed inset-0 bg-black bg-opacity-10"
                  onClick={() => setMobileMenuOpen(false)}
                ></div>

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
            <div className="px-3 md:px-6 pb-20">
<div className="grid grid-cols-1 md:grid-cols-[23rem_0.86fr_0.25fr] max-w-[100vw] py-6 gap-4">

<aside className="hidden md:block">
  <div className="sticky top-[8rem] max-h-[calc(100vh-9rem)] overflow-y-auto bg-white shadow-sm border border-gray-300 rounded-r-md p-4">
    {/* 👇 Slider at the top */}
    <div className="mb-4 h-48">
      <Slider
        slides={[
          {
            title: "Learn with Ease",
            description: "Explore tutorials designed for simplicity.",
            icon: <BookOpen className="w-8 h-8 text-blue-500" />,
          },
          {
            title: "Master Your Skills",
            description: "Advance your knowledge step by step.",
            icon: <GraduationCap className="w-8 h-8 text-green-500" />,
          },
          {
            title: "Practice with Code",
            description: "Try live examples within lessons.",
            icon: <Code className="w-8 h-8 text-purple-500" />,
          },
        ]}
      />
    </div>

    {/* 👇 Lesson topics list (your existing Sidebar) */}
    <Sidebar selectedCategory={selectedCategory} />
  </div>
</aside>


                <main className="bg-white shadow-sm border border-gray-300 rounded-md min-h-[70vh] p-6 mx-4 md:mx-8">
                  <TableOfContents
    items={[
      { id: "step_one_research_and_plan_section", label: "Step One: Research and Plan" },
      { id: "step_two_secure_funding_section", label: "Step Two: Secure Funding" },
      { id: "step_three_register_your_business_section", label: "Step Three: Register Your Business" },
      { id: "step_four_launch_your_business_section", label: "Step Four: Launch Your Business" },
      { id: "step_five_establish_your_business_section", label: "Step Five: Establish Your Business" },
      { id: "step_six_create_value_section", label: "Step Six: Create Value" },
      { id: "tips_for_buying_an_established_business_section", label: "Tips for Buying an Established Business" },
      { id: "ready_to_start_your_own_business_section", label: "Ready To Start Your Own Business?" },
      { id: "frequently_asked_questions_faqs_section", label: "Frequently Asked Questions (FAQs)" },
    ]}
  />
                  {children}

                  {!isHomePage && (
                    <div className="mt-6 border-t pt-6 bg-pink-50 rounded-xl p-4 shadow-sm">
                      <h2 className="text-lg font-semibold text-gray-800 mb-3">
                        We value your feedback
                      </h2>
                      <FeedbackForm />
                    </div>
                  )}
                </main>

                <aside
                  className="hidden lg:block h-fit shadow-sm border border-gray-300 rounded-l-md"
                  aria-hidden="true"
                ></aside>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
