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

  useEffect(() => {
    setCurrentSlide(0);
  }, [perSlide]);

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
    if (currentSlide >= slides.length) {
      const timeout = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentSlide(0);
      }, 1500);
      return () => clearTimeout(timeout);
    }
  }, [currentSlide, slides.length]);

  return (
    <section
      className="relative overflow-hidden bg-white py-12 sm:py-14"
      aria-roledescription="carousel"
      aria-label="What Students Say"
    >
      <div className="mx-auto mb-7 max-w-6xl px-5 sm:mb-8 sm:px-8 lg:px-10">
        <p className="text-sm font-semibold text-[#373dbb]">Learner stories</p>
        <h2 className="mt-1 text-2xl font-semibold text-[#0f172a] sm:text-[28px]">
          What Students Say
        </h2>
      </div>

      <div
        className="mx-auto max-w-6xl overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <div
          ref={slideRef}
          className={`flex ${isTransitioning ? "transition-transform duration-[1500ms] ease-in-out motion-reduce:transition-none" : ""}`}
          style={{
            transform: `translateX(-${(currentSlide * 100) / extendedSlides.length}%)`,
            width: `${extendedSlides.length * 100}%`,
          }}
          aria-live="off"
        >
          {extendedSlides.map((group, i) => (
            <div
              key={`${i}-${group[0]?.name ?? "empty"}`}
              className="flex shrink-0 justify-center gap-4 px-4 sm:gap-5"
              style={{ width: `${100 / extendedSlides.length}%` }}
              aria-hidden={i >= slides.length}
            >
              {group.map((t, j) => (
                <article
                  key={`${t.name}-${j}`}
                  className="flex min-w-0 flex-1 max-w-[400px] flex-col rounded-lg border border-[#e2e8f0] bg-[#f8faff] p-5 text-left shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-6"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={t.img}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-full border border-white object-cover shadow-sm"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[#0f172a]">{t.name}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{t.role}</p>
                    </div>
                    <FaQuoteLeft className="ml-auto h-4 w-4 shrink-0 text-[#373dbb]/40" aria-hidden="true" />
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-6 text-slate-600">
                    {t.text}
                  </blockquote>
                  <div className="mt-4 flex text-[#f59e0b]" aria-label={`${t.stars} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, k) =>
                      k + 1 <= t.stars ? (
                        <FaStar key={k} className="mr-1" aria-hidden="true" />
                      ) : t.stars - k === 0.5 ? (
                        <FaStarHalfAlt key={k} className="mr-1" aria-hidden="true" />
                      ) : (
                        <FaStar key={k} className="mr-1 text-slate-300" aria-hidden="true" />
                      )
                    )}
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
