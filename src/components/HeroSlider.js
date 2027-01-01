"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroSlider() {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    async function fetchSlides() {
      try {
        const res = await fetch("/api/slider");
        const data = await res.json();

        if (res.ok && Array.isArray(data)) {
          setSlides(data);
        }
      } catch (error) {
        console.error("Slider error:", error);
      }
    }

    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length, paused, current]);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  if (!slides.length) return null;

  return (
    <section
    
  className="relative w-full mt-20 pt-4 md:pt-15 px-3 md:px-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative w-full h-[420px] sm:h-[480px] md:h-[550px] lg:h-[620px] overflow-hidden rounded-2xl md:rounded-[28px] bg-zinc-100">

        {/* SLIDER IMAGES */}
        {slides.map((slide, index) => (
          <div
            key={slide._id || index}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out ${
              index === current
                ? "opacity-100 z-10"
                : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img
              src={`/uploads/${slide.image}`}
              alt={slide.title || `Collection ${index + 1}`}
              className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                index === current
                  ? "scale-110"
                  : "scale-100"
              }`}
              loading={index === 0 ? "eager" : "lazy"}
            />

            {/* PREMIUM GRADIENT OVERLAY */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

            {/* SLIDE TITLE */}
            {slide.title && (
              <div className="absolute bottom-20 md:bottom-24 left-6 md:left-14 right-6">
                <h2 className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight drop-shadow-lg max-w-3xl">
                  {slide.title}
                </h2>
              </div>
            )}
          </div>
        ))}

        {/* NAVIGATION ARROWS */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="absolute z-20 left-4 md:left-7 top-1/2 -translate-y-1/2
              flex items-center justify-center
              w-10 h-10 md:w-14 md:h-14
              rounded-full border border-white/40
              bg-black/20 backdrop-blur-xl text-white
              hover:bg-white hover:text-black
              transition-all duration-300 hover:scale-110"
            >
              <ChevronLeft size={24} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute z-20 right-4 md:right-7 top-1/2 -translate-y-1/2
              flex items-center justify-center
              w-10 h-10 md:w-14 md:h-14
              rounded-full border border-white/40
              bg-black/20 backdrop-blur-xl text-white
              hover:bg-white hover:text-black
              transition-all duration-300 hover:scale-110"
            >
              <ChevronRight size={24} strokeWidth={1.7} />
            </button>
          </>
        )}

        {/* BOTTOM SLIDE CONTROLS */}
        {slides.length > 1 && (
          <div className="absolute z-20 bottom-5 md:bottom-8 left-0 right-0 flex items-center justify-center gap-3">

            {slides.map((slide, index) => (
              <button
                key={slide._id || index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === current ? "true" : undefined}
                onClick={() => setCurrent(index)}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  index === current
                    ? "w-10 bg-white"
                    : "w-4 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}

          </div>
        )}

        {/* SLIDE COUNTER */}
        <div className="absolute z-20 bottom-5 md:bottom-8 right-5 md:right-8
          bg-black/25 backdrop-blur-lg border border-white/20
          rounded-full px-4 py-2 text-white text-xs font-medium tracking-widest">

          {String(current + 1).padStart(2, "0")} /{" "}
          {String(slides.length).padStart(2, "0")}

        </div>

      </div>
    </section>
  );
}