"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus, Minus, ShoppingBag } from "lucide-react";

export default function ShopTheLook({ products = [] }) {
  const [active, setActive] = useState(0);

  const lookProducts = products.slice(0, 3);

  const hotspots = [
    { top: "25%", left: "57%" },
    { top: "53%", left: "43%" },
    { top: "82%", left: "60%" },
  ];

  if (!lookProducts.length) return null;

  return (
    <section className="bg-[#f6f5f2] py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-10 lg:px-16">

        {/* Heading */}
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-gray-500">
              Curated Fashion
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-black md:text-5xl">
              Shop The Look
            </h2>

            <p className="mt-3 text-sm text-gray-600 md:text-base">
              Explore the pieces behind the complete look.
            </p>
          </div>
        </div>

        {/* Main Section */}
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">

          {/* Fashion Image */}
          <div className="group relative min-h-[480px] overflow-hidden rounded-2xl bg-gray-200 md:min-h-[650px]">

            <Image
              src="/images/shop-the-look.webp"
              alt="Curated fashion look"
              fill
              priority
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

            {/* Interactive Hotspots */}
            {lookProducts.map((product, index) => (
              <button
                key={product._id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Select ${product.name}`}
                style={hotspots[index]}
                className={`absolute z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white/60 shadow-xl transition-all duration-300 ${
                  active === index
                    ? "scale-110 bg-black text-white"
                    : "animate-pulse bg-white text-black"
                }`}
              >
                {active === index ? (
                  <Minus size={18} />
                ) : (
                  <Plus size={18} />
                )}
              </button>
            ))}

            <div className="absolute bottom-5 left-5 rounded-full bg-white/90 px-4 py-2 text-xs font-medium backdrop-blur-md">
              Tap + to explore
            </div>

          </div>

          {/* Product Collection */}
          <div className="flex flex-col justify-center rounded-2xl bg-white p-5 md:p-8">

            <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
                  Complete Outfit
                </p>

                <h3 className="mt-2 text-2xl font-semibold">
                  Featured Pieces
                </h3>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white">
                <ShoppingBag size={19} />
              </div>
            </div>

            <div className="space-y-4">

              {lookProducts.map((product, index) => {
                const variant = product.variants?.[0];

                const image = variant?.images?.[0];

                const price = Number(product.basePrice || 0);

                const discount = Number(
                  product.discountPercent || 0
                );

                const finalPrice =
                  price - (price * discount) / 100;

                return (
                  <div
                    key={product._id}
                    onMouseEnter={() => setActive(index)}
                    className={`flex gap-4 rounded-xl border p-3 transition-all duration-300 ${
                      active === index
                        ? "border-black bg-[#f7f7f7] shadow-sm"
                        : "border-gray-200"
                    }`}
                  >

                    {/* Product Image */}
                    <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">

                      {image && (
                        <Image
                          src={image}
                          alt={product.name}
                          fill
                          sizes="100px"
                          className="object-cover"
                        />
                      )}

                    </div>

                    {/* Product Details */}
                    <div className="flex flex-1 flex-col justify-center">

                      <p className="text-[10px] font-medium uppercase tracking-widest text-gray-500">
                        Piece 0{index + 1}
                      </p>

                      <h4 className="mt-1 text-base font-semibold text-black">
                        {product.name}
                      </h4>

                      <div className="mt-2 flex items-center gap-2">
                        <span className="font-semibold">
                          ${finalPrice.toFixed(2)}
                        </span>

                        {discount > 0 && (
                          <>
                            <span className="text-sm text-gray-400 line-through">
                              ${price.toFixed(2)}
                            </span>

                            <span className="rounded bg-red-50 px-2 py-1 text-xs text-red-600">
                              -{discount}%
                            </span>
                          </>
                        )}
                      </div>

                      <Link
                        href={`/${product.mainCategory}/${product.middleCategory}/${product.subcategory}`}
                        className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4"
                      >
                        Explore Category
                        <ArrowUpRight size={15} />
                      </Link>

                    </div>

                  </div>
                );
              })}

            </div>

            {/* Bottom CTA */}
            <Link
              href="/shop"
              className="mt-7 flex items-center justify-center gap-3 rounded-full bg-black px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-gray-800"
            >
              Explore More Looks
              <ArrowUpRight size={18} />
            </Link>

          </div>

        </div>
      </div>
    </section>
  );
}