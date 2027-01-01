"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Truck,
  BadgeCheck,
  RotateCcw,
  Headphones,
} from "lucide-react";

import HomeProducts from "./HomeProducts";
import AuthModal from "@/components/AuthModal";
import ProductFinder from "@/components/ProductFinder";

const banners = [
  {
    img: "/Men.jpg",
    category: "men",
    label: "Men's collection",
    title: "The New Standard",
    subtitle: "Modern essentials for everyday wear.",
  },
  {
    img: "/women.jpg",
    category: "women",
    label: "Women's collection",
    title: "Effortless Style",
    subtitle: "Refined pieces for every occasion.",
  },
  {
    img: "/girl.jpg",
    category: "girls",
    label: "Girls' collection",
    title: "Little Style Icons",
    subtitle: "Playful looks for everyday adventures.",
  },
  {
    img: "/boy.jpg",
    category: "boys",
    label: "Boys' collection",
    title: "Made to Move",
    subtitle: "Comfortable styles for active days.",
  },
];

const featuredCats = [
  {
    name: "men",
    img: "/Men.jpg",
    span: "md:col-span-2 md:row-span-2",
    desc: "Bold & Sharp",
  },
  {
    name: "women",
    img: "/women.jpg",
    span: "",
    desc: "Effortless Elegance",
  },
  {
    name: "girls",
    img: "/girl.jpg",
    span: "",
    desc: "Playful Classics",
  },
  {
    name: "boys",
    img: "/boy.jpg",
    span: "",
    desc: "Made to Move",
  },
];

const benefits = [
  {
    icon: Truck,
    title: "Worldwide Shipping",
    desc: "Fast & reliable",
  },
  {
    icon: BadgeCheck,
    title: "Premium Quality",
    desc: "Crafted with care",
  },
  {
    icon: RotateCcw,
    title: "15-Day Returns",
    desc: "No questions asked",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Ready to help",
  },
];

export default function HomeClient({ products }) {
  const { data: session } = useSession();

  const [currentBanner, setCurrentBanner] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [paused, setPaused] = useState(false);

  // Auto-slide every 6 seconds.
  useEffect(() => {
    if (paused || banners.length < 2) return;

    const timer = setTimeout(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 6000);

    return () => clearTimeout(timer);
  }, [currentBanner, paused]);

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length);
  };

  const prevBanner = () => {
    setCurrentBanner(
      (prev) => (prev - 1 + banners.length) % banners.length
    );
  };

  return (
    <div className="bg-white text-zinc-950 selection:bg-black selection:text-white">
      <ProductFinder />

      {/* HERO SLIDER */}
      <section
        aria-label="Featured collections"
        aria-roledescription="carousel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setPaused(false);
          }
        }}
        className="relative mt-[65px] w-full overflow-hidden bg-zinc-200
          h-[520px] sm:h-[560px] lg:h-[min(72vw,720px)] lg:min-h-[500px]"
      >
        {banners.map((item, index) => {
          const active = index === currentBanner;

          return (
            <div
              key={item.category}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700
                ${
                  active
                    ? "z-10 opacity-100"
                    : "z-0 opacity-0 pointer-events-none"
                }`}
            >
              <Image
                src={item.img}
                alt={`${item.label} fashion banner`}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover object-[65%_center] md:object-center"
              />

              {/* Keep text readable over the image. */}
              <div className="absolute inset-0 bg-gradient-to-t
                from-black/80 via-black/20 to-transparent
                md:bg-gradient-to-r md:from-black/75
                md:via-black/25 md:to-transparent"
              />

              <div className="absolute inset-0 flex items-end
                md:items-center">
                <div className="w-full px-6 pb-24 sm:px-10
                  md:w-[58%] md:px-14 md:pb-0 lg:px-20">

                  <p className="mb-3 text-[11px] font-semibold
                    uppercase tracking-[0.28em] text-white/85">
                    {item.label}
                  </p>

                  <h1 className="max-w-2xl text-4xl font-black
                    leading-[0.98] tracking-tight text-white
                    sm:text-5xl lg:text-7xl">
                    {item.title}
                  </h1>

                  <p className="mt-4 max-w-md text-sm
                    text-white/85 sm:text-base">
                    {item.subtitle}
                  </p>

                  <Link
                    href={`/${item.category}`}
                    tabIndex={active ? 0 : -1}
                    className="mt-6 inline-flex items-center gap-4
                      bg-white px-6 py-4 text-xs font-bold uppercase
                      tracking-[0.16em] text-black transition-colors
                      hover:bg-black hover:text-white"
                  >
                    Explore Collection
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {/* SLIDER CONTROLS */}
        <div className="absolute bottom-5 left-6 right-6 z-20
          flex items-center justify-between sm:left-10 sm:right-10
          md:bottom-7 md:left-14 md:right-14 lg:left-20 lg:right-20">

          <div className="flex items-center gap-2">
            {banners.map((item, index) => (
              <button
                key={item.category}
                type="button"
                aria-label={`Go to ${item.label}`}
                aria-current={index === currentBanner ? "true" : undefined}
                onClick={() => setCurrentBanner(index)}
                className={`h-1.5 rounded-full transition-all duration-300
                  ${
                    index === currentBanner
                      ? "w-9 bg-white"
                      : "w-4 bg-white/50 hover:bg-white"
                  }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevBanner}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center
                rounded-full border border-white/50 bg-black/20
                text-white backdrop-blur-md transition hover:bg-white
                hover:text-black"
            >
              <ArrowLeft size={19} />
            </button>

            <button
              type="button"
              onClick={nextBanner}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center
                rounded-full border border-white/50 bg-black/20
                text-white backdrop-blur-md transition hover:bg-white
                hover:text-black"
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="mx-auto max-w-[1600px] px-4 py-14
        sm:px-6 md:px-12 md:py-20">

        <div className="mb-7 md:mb-10">
          <p className="mb-2 text-[11px] font-bold uppercase
            tracking-[0.25em] text-zinc-500">
            Shop by collection
          </p>

          <h2 className="text-3xl font-black tracking-tight md:text-5xl">
            Browse Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4
          sm:grid-cols-2 md:grid-cols-3 md:auto-rows-[300px]
          lg:auto-rows-[360px]">

          {featuredCats.map((cat) => (
            <Link
              key={cat.name}
              href={`/${cat.name}`}
              className={`group relative min-h-[320px] overflow-hidden
                bg-zinc-100 md:min-h-0 ${cat.span}`}
            >
              <Image
                src={cat.img}
                alt={`${cat.name} collection`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 66vw"
                className="object-cover transition-transform
                  duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t
                from-black/75 via-black/10 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0
                flex items-end justify-between gap-3 p-6 text-white
                md:p-8">

                <div>
                  <p className="mb-1 text-xs uppercase
                    tracking-[0.18em] text-white/80">
                    {cat.desc}
                  </p>

                  <h3 className="text-3xl font-black capitalize
                    tracking-tight md:text-4xl">
                    {cat.name}
                  </h3>
                </div>

                <span className="flex h-11 w-11 shrink-0
                  items-center justify-center rounded-full
                  border border-white/60 transition-colors
                  group-hover:bg-white group-hover:text-black">
                  <ArrowUpRight size={21} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* EXISTING PRODUCTS SECTION */}
      <HomeProducts products={products} />

      {/* MEMBERSHIP BANNER */}
      {!session && (
        <section className="mx-auto max-w-[1600px] px-4 py-12
          sm:px-6 md:px-12 md:py-20">

          <div className="relative flex min-h-[320px] items-center
            overflow-hidden bg-zinc-950 md:min-h-[400px]">

            <Image
              src="/banner2.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center opacity-35"
            />

            <div className="absolute inset-0 bg-gradient-to-r
              from-black/90 via-black/50 to-transparent" />

            <div className="relative z-10 max-w-xl px-6 py-12
              text-white sm:px-10 md:px-14">

              <p className="mb-3 text-xs font-bold uppercase
                tracking-[0.25em] text-white/70">
                Member benefits
              </p>

              <h2 className="text-4xl font-black tracking-tight
                md:text-6xl">
                The Insider Club
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-white/80
                md:text-base">
                Get early access to new drops and 15% off your
                first order.
              </p>

              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="mt-6 inline-flex items-center gap-3
                  bg-white px-7 py-4 text-xs font-bold uppercase
                  tracking-[0.15em] text-black transition-colors
                  hover:bg-zinc-200"
              >
                Join Now
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MANUAL AUTH MODAL */}
      <AuthModal
        isOpen={showAuthModal && !session}
        onClose={() => setShowAuthModal(false)}
      />

      {/* STORE BENEFITS */}
      <section className="border-t border-zinc-200 bg-zinc-50">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2
          gap-y-8 px-6 py-10 md:grid-cols-4 md:px-12 md:py-14">

          {benefits.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex flex-col items-center px-3 text-center"
              >
                <Icon
                  size={27}
                  strokeWidth={1.5}
                  className="mb-3 text-zinc-800"
                />

                <h3 className="text-xs font-bold uppercase
                  tracking-wider">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-zinc-500">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}