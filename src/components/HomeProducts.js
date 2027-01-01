"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const categories = ["men", "women", "girls", "boys"];

const collectionInfo = {
  men: {
    title: "Men",
    subtitle: "Modern menswear",
    bg: "bg-white",
  },
  women: {
    title: "Women",
    subtitle: "Effortless elegance",
    bg: "bg-[#f7f5f2]",
  },
  girls: {
    title: "Girls",
    subtitle: "Little style icons",
    bg: "bg-[#faf4f4]",
  },
  boys: {
    title: "Boys",
    subtitle: "Made for adventure",
    bg: "bg-[#f2f5f8]",
  },
};

function ProductCard({ product }) {
  const variant = product.variants?.[0];
  const images = variant?.images || [];
  const sizes = variant?.sizes || [];

  const imgSrc = images[0] || "/placeholder.jpg";
  const secondImg = images[1];

  const price = sizes[0]?.price ?? product.basePrice ?? 0;
  const discount = Number(product.discountPercent) || 0;

  const hasDiscount = discount > 0 && discount <= 100;
  const finalPrice = hasDiscount
    ? price * (1 - discount / 100)
    : price;

  const href = [
    product.mainCategory,
    product.middleCategory,
    product.subcategory,
  ]
    .map((part) => encodeURIComponent(part))
    .join("/");

  return (
    <Link
      href={`/${href}`}
      className="group block min-w-0 snap-start"
    >
      {/* PRODUCT IMAGE */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#eae8e5]">

        <Image
          src={imgSrc}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 70vw, (max-width: 1024px) 40vw, 25vw"
          className={`object-cover transition-all duration-700 ease-out
            group-hover:scale-[1.04]
            ${secondImg ? "group-hover:opacity-0" : ""}
          `}
        />

        {secondImg && (
          <Image
            src={secondImg}
            alt={`${product.name} alternate view`}
            fill
            sizes="(max-width: 640px) 70vw, (max-width: 1024px) 40vw, 25vw"
            className="object-cover opacity-0 scale-105
              transition-all duration-700 ease-out
              group-hover:scale-100 group-hover:opacity-100"
          />
        )}

        {/* DISCOUNT BADGE */}
        {hasDiscount && (
          <span className="absolute left-3 top-3 bg-black
            px-3 py-1.5 text-[10px] font-bold tracking-wider text-white">
            -{discount}%
          </span>
        )}

        {/* HOVER SHOP BUTTON */}
        <div className="absolute bottom-0 left-0 right-0
          translate-y-full bg-black py-4 text-center
          text-[11px] font-bold uppercase tracking-[0.2em]
          text-white transition-transform duration-300
          group-hover:translate-y-0 group-focus-visible:translate-y-0">
          Explore Collection
        </div>
      </div>

      {/* PRODUCT DETAILS */}
      <div className="pt-4 pb-2">

        <p className="mb-1 text-[10px] font-semibold uppercase
          tracking-[0.18em] text-zinc-500">
          {product.middleCategory}
        </p>

        <h3 className="line-clamp-2 text-base font-semibold
          leading-snug text-zinc-950">
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-lg font-bold text-zinc-950">
            Rs. {Number(finalPrice).toLocaleString("en-PK")}
          </span>

          {hasDiscount && (
            <span className="text-sm text-zinc-400 line-through">
              Rs. {Number(price).toLocaleString("en-PK")}
            </span>
          )}
        </div>

        {/* AVAILABLE SIZES */}
        {sizes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sizes.slice(0, 5).map((size, index) => (
              <span
                key={`${size.size}-${index}`}
                className="border border-zinc-300 px-2 py-1
                  text-[10px] font-medium text-zinc-600"
              >
                {size.size}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

function CollectionSection({ category, products, index }) {
  const sliderRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const info = collectionInfo[category];

  function scrollSlider(direction) {
    const slider = sliderRef.current;
    if (!slider) return;

    slider.scrollBy({
      left: direction * slider.clientWidth * 0.75,
      behavior: "smooth",
    });
  }

  function updateScroll() {
    const slider = sliderRef.current;
    if (!slider) return;

    setAtStart(slider.scrollLeft <= 2);
    setAtEnd(
      slider.scrollLeft + slider.clientWidth >=
        slider.scrollWidth - 2
    );
  }

  if (!products.length) return null;

  return (
    <section className={`${info.bg} border-b border-zinc-200 py-12 md:py-20`}>
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-12">

        {/* COLLECTION HEADER */}
        <div className="mb-7 flex flex-wrap items-end
          justify-between gap-5 md:mb-10">

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase
              tracking-[0.25em] text-zinc-500">
              0{index + 1} / {info.subtitle}
            </p>

            <h2 className="text-4xl font-black uppercase
              tracking-tighter text-zinc-950 md:text-6xl">
              {info.title}
            </h2>
          </div>

          <div className="flex items-center gap-4">

            <Link
              href={`/${category}`}
              className="group inline-flex items-center gap-2
                border-b border-black pb-1 text-[11px]
                font-bold uppercase tracking-wider"
            >
              View collection
              <ArrowUpRight
                size={16}
                className="transition-transform
                  group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>

            {/* CAROUSEL ARROWS */}
            <div className="hidden items-center gap-2 md:flex">
              <button
                type="button"
                aria-label={`Previous ${category} products`}
                disabled={atStart}
                onClick={() => scrollSlider(-1)}
                className="flex h-11 w-11 items-center justify-center
                  rounded-full border border-zinc-300 bg-white
                  transition-colors hover:bg-black hover:text-white
                  disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                aria-label={`Next ${category} products`}
                disabled={atEnd}
                onClick={() => scrollSlider(1)}
                className="flex h-11 w-11 items-center justify-center
                  rounded-full border border-zinc-300 bg-white
                  transition-colors hover:bg-black hover:text-white
                  disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* PRODUCT CAROUSEL */}
        <div
          ref={sliderRef}
          onScroll={updateScroll}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto
            pb-3 [scrollbar-width:none] md:gap-6
            [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="w-[68%] shrink-0 snap-start sm:w-[44%]
                md:w-[31%] lg:w-[24%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <p className="mt-3 text-[10px] font-medium uppercase
          tracking-widest text-zinc-400 md:hidden">
          Swipe to explore →
        </p>

      </div>
    </section>
  );
}

export default function HomeProducts({ products = [] }) {
  return (
    <div className="w-full">
      {categories.map((category, index) => {
        const items = products
          .filter(
            (product) =>
              product.mainCategory?.toLowerCase() === category
          )
          .slice(0, 10);

        return (
          <CollectionSection
            key={category}
            category={category}
            products={items}
            index={index}
          />
        );
      })}
    </div>
  );
}