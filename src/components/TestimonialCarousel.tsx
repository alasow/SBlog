"use client";

import { useState, useEffect, useRef } from "react";
import { FaStar, FaStarHalfAlt, FaQuoteLeft } from "react-icons/fa";

const testimonials = [
  { name: "Anna Deynah", role: "UX Designer", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(1).webp", text: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quod eos id officiis hic tenetur quae quaerat ad velit.", stars: 5 },
  { name: "John Doe", role: "Web Developer", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(32).webp", text: "Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam.", stars: 4.5 },
  { name: "Maria Kate", role: "Photographer", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(10).webp", text: "At vero eos et accusamus et iusto odio dignissimos ducimus.", stars: 4 },
  { name: "Alex Rey", role: "Web Developer", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(4).webp", text: "Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit.", stars: 4.5 },
  { name: "Fatima Ahmed", role: "Photographer", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(5).webp", text: "At vero eos et accusamus et iusto odio dignissimos ducimus.", stars: 4 },
  { name: "Ali Hussein", role: "Developer", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(8).webp", text: "I love how visual and organized everything is!", stars: 5 },
  { name: "Leylo Jeilani", role: "Nurse", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(8).webp", text: "I love how visual and organized everything is!", stars: 4 },
  { name: "Aweys Jeilani", role: "Teacher", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(8).webp", text: "I love how visual and organized everything is!", stars: 4.5 },
  { name: "Abraar", role: "Digital", img: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img%20(8).webp", text: "I love how visual and organized everything is!", stars: 4.5 },
];

export default function TestimonialCarousel() {
  const slideRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [perSlide, setPerSlide] = useState(3);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // Adjust slides per view based on screen width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) setPerSlide(1);
      else if (window.innerWidth < 1024) setPerSlide(2);
      else setPerSlide(3);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Generate slides dynamically
  const slides = [];
  for (let i = 0; i < testimonials.length; i += perSlide) {
    slides.push(testimonials.slice(i, i + perSlide));
  }
  const extendedSlides = [...slides, ...slides];

  // Slide interval
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => prev + 1);
      setIsTransitioning(true);
    }, 7000); // reading time
    return () => clearInterval(interval);
  }, [isPaused]);

  // Looping reset
  useEffect(() => {
    if (currentSlide === slides.length) {
      const timeout = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentSlide(0);
      }, 1500);
      return () => clearTimeout(timeout);
    }
  }, [currentSlide, slides.length]);

  return (
    <section className="bg-white py-16 text-center overflow-hidden relative">
      <h2 className="text-3xl font-bold mb-10 text-gray-900">What Students Say</h2>

      <div
        className="flex justify-center overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          ref={slideRef}
          className={`flex ${isTransitioning ? "transition-transform duration-[1500ms] ease-in-out" : ""}`}
          style={{
            transform: `translateX(-${currentSlide * 100}%)`,
            width: `${extendedSlides.length * 100}%`,
          }}
        >
          {extendedSlides.map((group, i) => (
            <div
              key={i}
              className={`flex justify-center gap-6 w-full flex-shrink-0 px-4`}
            >
              {group.map((t, j) => (
                <div
                  key={j}
                  className="bg-gray-50 w-full sm:w-80 rounded-3xl shadow-lg p-6 sm:p-8 flex flex-col items-center hover:shadow-xl hover:-translate-y-1 transition-transform duration-500"
                >
                  <img
                    src={t.img}
                    alt={t.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mb-4 shadow-lg object-cover"
                  />
                  <h5 className="text-lg font-semibold">{t.name}</h5>
                  <p className="text-gray-500 mb-2">{t.role}</p>
                  <p className="text-gray-600 italic mb-4 text-sm sm:text-base leading-relaxed">
                    <FaQuoteLeft className="inline text-purple-400 mr-2" />
                    {t.text}
                  </p>
                  <div className="flex justify-center text-yellow-400">
                    {Array.from({ length: 5 }).map((_, k) =>
                      k + 1 <= t.stars ? (
                        <FaStar key={k} className="mx-0.5" />
                      ) : t.stars - k === 0.5 ? (
                        <FaStarHalfAlt key={k} className="mx-0.5" />
                      ) : (
                        <FaStar key={k} className="mx-0.5 text-gray-300" />
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
