"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Shirt,
  Users,
  Baby,
  Heart,
  Layers3,
  SlidersHorizontal,
  Wallet,
  ChevronDown,
  Search,
  Loader2,
  AlertCircle,
  Check,
} from "lucide-react";

const mainCategories = [
  { value: "men", label: "Men", icon: Shirt },
  { value: "women", label: "Women", icon: Heart },
  { value: "boys", label: "Boys", icon: Users },
  { value: "girls", label: "Girls", icon: Baby },
];

// ================= PRICE SETTINGS =================

const PRICE_MIN = 0;
const PRICE_MAX = 50000;
const PRICE_STEP = 100;
const CURRENCY = "Rs.";

function formatPrice(value) {
  return `${CURRENCY} ${Number(value).toLocaleString("en-PK")}`;
}

// ================= DUAL PRICE SLIDER =================

function PriceRangeSlider({
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
}) {
  const leftPercent =
    ((minPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  const rightPercent =
    ((maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  function updateMin(value) {
    setMinPrice(
      Math.min(Number(value), maxPrice - PRICE_STEP)
    );
  }

  function updateMax(value) {
    setMaxPrice(
      Math.max(Number(value), minPrice + PRICE_STEP)
    );
  }

  return (
    <div className="rounded-[24px] border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">

      {/* PRICE DISPLAY */}

      <div className="mb-6 flex items-center justify-between gap-3">

        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">
            Minimum Price
          </p>

          <p className="text-lg font-black tracking-tight text-black sm:text-xl">
            {formatPrice(minPrice)}
          </p>
        </div>

        <div className="h-px flex-1 bg-zinc-200" />

        <div className="text-right">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">
            Maximum Price
          </p>

          <p className="text-lg font-black tracking-tight text-black sm:text-xl">
            {formatPrice(maxPrice)}
          </p>
        </div>

      </div>

      {/* DOUBLE RANGE SLIDER */}

      <div className="relative mx-2 h-8">

        {/* BASE TRACK */}

        <div className="absolute left-0 right-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-zinc-200" />

        {/* SELECTED TRACK */}

        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-black"
          style={{
            left: `${leftPercent}%`,
            width: `${rightPercent - leftPercent}%`,
          }}
        />

        {/* MINIMUM HANDLE */}

        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={minPrice}
          onChange={(e) => updateMin(e.target.value)}
          aria-label="Minimum price"
          className="finder-range absolute inset-0 z-10 m-0 h-8 w-full"
        />

        {/* MAXIMUM HANDLE */}

        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={maxPrice}
          onChange={(e) => updateMax(e.target.value)}
          aria-label="Maximum price"
          className="finder-range absolute inset-0 z-20 m-0 h-8 w-full"
        />

      </div>

      {/* PRICE SCALE */}

      <div className="mt-2 flex justify-between text-[10px] font-semibold text-zinc-400 sm:text-xs">
        <span>{formatPrice(PRICE_MIN)}</span>
        <span>{formatPrice(PRICE_MAX)}</span>
      </div>

      {/* RESET */}

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">

        <span className="text-xs text-zinc-500">
          Drag both handles to adjust
        </span>

        <button
          type="button"
          onClick={() => {
            setMinPrice(PRICE_MIN);
            setMaxPrice(PRICE_MAX);
          }}
          className="text-xs font-bold text-black underline underline-offset-4"
        >
          Reset
        </button>

      </div>

    </div>
  );
}

export default function ProductFinder() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [main, setMain] = useState("");
  const [middle, setMiddle] = useState("");
  const [sub, setSub] = useState("");

  const [minPrice, setMinPrice] = useState(PRICE_MIN);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);

  // ================= OPEN POPUP =================

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // ================= LOAD CATEGORIES =================

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/category", {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !Array.isArray(data)) {
          throw new Error("Unable to load categories.");
        }

        setCategories(data);
      } catch (error) {
        console.error("Category fetch error:", error);
        setError("Unable to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  // ================= MODAL CONTROL =================

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleEscape(e) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // ================= CATEGORY FILTERS =================

  const middleCategories = [
    ...new Set(
      categories
        .filter((c) => c.mainCategory === main)
        .map((c) => c.middleCategory)
        .filter(Boolean)
    ),
  ];

  const subcategories = [
    ...new Set(
      categories
        .filter(
          (c) =>
            c.mainCategory === main &&
            c.middleCategory === middle
        )
        .map((c) => c.subcategory)
        .filter(Boolean)
    ),
  ];

  // ================= PRODUCT SEARCH =================

  async function findProducts(e) {
    e.preventDefault();

    setError("");

    if (!main || searching) return;

    if (minPrice > maxPrice) {
      setError("Invalid price range.");
      return;
    }

    setSearching(true);

    try {
      const params = new URLSearchParams();

      params.set("main", main);

      if (middle) params.set("middle", middle);
      if (sub) params.set("sub", sub);

      params.set("minPrice", String(minPrice));
      params.set("maxPrice", String(maxPrice));

      const res = await fetch(
        `/api/products?${params.toString()}`,
        {
          cache: "no-store",
        }
      );

      const products = await res.json();

      if (!res.ok || !Array.isArray(products)) {
        throw new Error("Product search failed.");
      }

      if (products.length === 0) {
        setError(
          "No matching products found. Try another category or price range."
        );
        return;
      }

      const priceParams = new URLSearchParams();

      priceParams.set("minPrice", String(minPrice));
      priceParams.set("maxPrice", String(maxPrice));

      let path = `/${encodeURIComponent(main)}`;

      if (middle) {
        path += `/${encodeURIComponent(middle)}`;
      }

      if (middle && sub) {
        path += `/${encodeURIComponent(sub)}`;
      }

      setOpen(false);

      router.push(`${path}?${priceParams.toString()}`);

    } catch (error) {
      console.error("Product search error:", error);

      setError("Something went wrong. Please try again.");
    } finally {
      setSearching(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <style jsx global>{`
        @keyframes finderEnter {
          from {
            opacity: 0;
            transform: translateY(35px) scale(0.96);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes finderGlow {
          0%, 100% {
            opacity: 0.45;
          }

          50% {
            opacity: 0.8;
          }
        }

        .finder-modal {
          animation: finderEnter 0.5s
            cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .finder-glow {
          animation: finderGlow 5s ease-in-out infinite;
        }

        .finder-scroll::-webkit-scrollbar {
          width: 5px;
        }

        .finder-scroll::-webkit-scrollbar-thumb {
          background: #d4d4d8;
          border-radius: 20px;
        }

        /* DUAL RANGE SLIDER */

        .finder-range {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          pointer-events: none;
          outline: none;
        }

        .finder-range::-webkit-slider-runnable-track {
          background: transparent;
          height: 8px;
        }

        .finder-range::-moz-range-track {
          background: transparent;
          height: 8px;
        }

        .finder-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          pointer-events: auto;
          width: 25px;
          height: 25px;
          margin-top: -8.5px;
          border-radius: 50%;
          background: #ffffff;
          border: 3px solid #000000;
          box-shadow: 0 3px 10px rgba(0,0,0,0.22);
          cursor: grab;
          transition: box-shadow 0.2s ease;
        }

        .finder-range::-moz-range-thumb {
          pointer-events: auto;
          width: 19px;
          height: 19px;
          border-radius: 50%;
          background: #ffffff;
          border: 3px solid #000000;
          box-shadow: 0 3px 10px rgba(0,0,0,0.22);
          cursor: grab;
        }

        .finder-range::-webkit-slider-thumb:active {
          cursor: grabbing;
          background: #000000;
          box-shadow: 0 0 0 6px rgba(0,0,0,0.1);
        }

        .finder-range::-moz-range-thumb:active {
          cursor: grabbing;
          background: #000000;
          box-shadow: 0 0 0 6px rgba(0,0,0,0.1);
        }

        .finder-range:focus-visible::-webkit-slider-thumb {
          box-shadow: 0 0 0 5px rgba(0,0,0,0.2);
        }

        .finder-range:focus-visible::-moz-range-thumb {
          box-shadow: 0 0 0 5px rgba(0,0,0,0.2);
        }

        @media (prefers-reduced-motion: reduce) {
          .finder-modal,
          .finder-glow {
            animation: none;
          }
        }
      `}</style>

      {/* BACKDROP */}

      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md md:p-6"
        onClick={() => setOpen(false)}
      >

        {/* MAIN MODAL */}

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="finder-title"
          className="finder-modal relative flex max-h-[94vh] w-full max-w-[1050px] overflow-hidden rounded-[28px] border border-white/20 bg-white shadow-[0_35px_120px_rgba(0,0,0,0.45)] md:rounded-[40px]"
          onClick={(e) => e.stopPropagation()}
        >

          {/* LEFT EDITORIAL PANEL */}

          <div className="relative hidden w-[37%] shrink-0 overflow-hidden bg-[#111111] lg:flex lg:flex-col">

            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85')",
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/95" />

            <div className="finder-glow pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-amber-500/20 blur-[90px]" />

            <div className="relative z-10 p-8">

              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 backdrop-blur-xl">

                <Sparkles size={15} className="text-amber-300" />

                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white">
                  Style Concierge
                </span>

              </div>

            </div>

            <div className="relative z-10 mt-auto p-8 pb-10">

              <div className="mb-6 h-[2px] w-12 bg-white/70" />

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.35em] text-white/70">
                Curated Shopping
              </p>

              <h2 className="text-[46px] font-black leading-[0.95] tracking-[-0.06em] text-white">
                Your style.
                <br />
                Your rules.
              </h2>

              <p className="mt-5 max-w-[270px] text-sm leading-relaxed text-white/75">
                Discover pieces that match your taste,
                preferences and budget.
              </p>

              <div className="mt-8 flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xl">
                  <ShoppingBag size={19} />
                </div>

                <div>
                  <p className="text-xs font-bold text-white">
                    Personalized Experience
                  </p>

                  <p className="mt-1 text-[10px] text-white/60">
                    Curated for your wardrobe
                  </p>
                </div>

              </div>

            </div>

          </div>

          {/* RIGHT FORM PANEL */}

          <div className="finder-scroll relative min-w-0 flex-1 overflow-y-auto bg-[#fcfcfc]">

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close product finder"
              className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm transition-all duration-300 hover:rotate-90 hover:bg-black hover:text-white"
            >
              <X size={19} />
            </button>

            <div className="p-5 pt-8 sm:p-8 lg:p-10">

              {/* HEADER */}

              <div className="mb-7 pr-9">

                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5">

                  <span className="h-2 w-2 rounded-full bg-emerald-500" />

                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">
                    Personal Shopper
                  </span>

                </div>

                <h2
                  id="finder-title"
                  className="text-[34px] font-black leading-[1.05] tracking-[-0.055em] text-zinc-950 sm:text-[46px]"
                >
                  Find Your Style
                  <span className="text-zinc-400">.</span>
                </h2>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-500">
                  Tell us what you're looking for and explore
                  products selected around your preferences.
                </p>

              </div>

              <form onSubmit={findProducts} className="space-y-6">

                {/* 01 MAIN CATEGORY */}

                <div>

                  <div className="mb-3 flex items-center gap-2">

                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-[11px] font-bold text-white">
                      01
                    </span>

                    <h3 className="text-sm font-bold text-zinc-900">
                      Choose Category
                    </h3>

                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:gap-3">

                    {mainCategories.map((cat) => {
                      const Icon = cat.icon;
                      const selected = main === cat.value;

                      return (
                        <button
                          key={cat.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setMain(cat.value);
                            setMiddle("");
                            setSub("");
                            setError("");
                          }}
                          className={`group relative flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-[19px] border px-2 py-4 transition-all duration-300 sm:min-h-[100px] ${
                            selected
                              ? "border-black bg-black text-white shadow-[0_8px_20px_rgba(0,0,0,0.18)]"
                              : "border-zinc-200 bg-white text-zinc-600 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-md"
                          }`}
                        >

                          {selected && (
                            <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-white text-black">
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}

                          <Icon
                            size={25}
                            strokeWidth={1.6}
                            className="transition-transform duration-300 group-hover:scale-110"
                          />

                          <span className="text-xs font-bold sm:text-sm">
                            {cat.label}
                          </span>

                        </button>
                      );
                    })}

                  </div>

                </div>

                {/* 02 PRODUCT TYPE + SUBCATEGORY */}

                <div>

                  <div className="mb-3 flex items-center gap-2">

                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-[11px] font-bold text-white">
                      02
                    </span>

                    <h3 className="text-sm font-bold text-zinc-900">
                      Refine Your Selection
                    </h3>

                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    <div>

                      <label
                        htmlFor="finder-middle"
                        className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500"
                      >
                        Product Type
                      </label>

                      <div className="relative">

                        <Layers3
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                        />

                        <select
                          id="finder-middle"
                          value={middle}
                          disabled={!main || loading}
                          onChange={(e) => {
                            setMiddle(e.target.value);
                            setSub("");
                            setError("");
                          }}
                          className="w-full appearance-none rounded-2xl border border-zinc-200 bg-white py-3.5 pl-11 pr-9 text-sm font-medium text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 disabled:bg-zinc-100 disabled:text-zinc-400"
                        >

                          <option value="">
                            {loading ? "Loading..." : "Select Type"}
                          </option>

                          {middleCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}

                        </select>

                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
                        />

                      </div>

                    </div>

                    <div>

                      <label
                        htmlFor="finder-sub"
                        className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500"
                      >
                        Subcategory
                      </label>

                      <div className="relative">

                        <SlidersHorizontal
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                        />

                        <select
                          id="finder-sub"
                          value={sub}
                          disabled={!middle}
                          onChange={(e) => {
                            setSub(e.target.value);
                            setError("");
                          }}
                          className="w-full appearance-none rounded-2xl border border-zinc-200 bg-white py-3.5 pl-11 pr-9 text-sm font-medium text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 disabled:bg-zinc-100 disabled:text-zinc-400"
                        >

                          <option value="">
                            Select Subcategory
                          </option>

                          {subcategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}

                        </select>

                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
                        />

                      </div>

                    </div>

                  </div>

                </div>

                {/* 03 NEW PRICE RANGE SLIDER */}

                <div>

                  <div className="mb-3 flex items-center gap-2">

                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-[11px] font-bold text-white">
                      03
                    </span>

                    <h3 className="text-sm font-bold text-zinc-900">
                      Set Your Budget
                    </h3>

                  </div>

                  <div className="mb-3 flex items-center gap-2">

                    <Wallet size={17} className="text-zinc-600" />

                    <span className="text-xs font-semibold text-zinc-600">
                      Preferred Price Range
                    </span>

                  </div>

                  <PriceRangeSlider
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    setMinPrice={setMinPrice}
                    setMaxPrice={setMaxPrice}
                  />

                </div>

                {/* ERROR MESSAGE */}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700"
                  >

                    <AlertCircle
                      size={19}
                      className="mt-0.5 shrink-0"
                    />

                    <div>

                      <p className="text-sm font-bold">
                        Search Notice
                      </p>

                      <p className="mt-1 text-xs leading-relaxed">
                        {error}
                      </p>

                    </div>

                  </div>
                )}

                {/* SEARCH BUTTON */}

                <button
                  type="submit"
                  disabled={!main || searching}
                  className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-black px-5 py-[18px] text-white shadow-[0_10px_25px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
                >

                  {searching ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />

                      <span className="text-sm font-bold">
                        Finding Products...
                      </span>
                    </>
                  ) : (
                    <>
                      <Search size={18} />

                      <span className="text-sm font-bold tracking-wide">
                        Discover My Products
                      </span>

                      <ArrowRight
                        size={19}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </>
                  )}

                </button>

                {/* SKIP */}

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="block w-full text-center text-xs font-semibold text-zinc-500 transition hover:text-black"
                >
                  Skip and continue shopping
                </button>

              </form>

            </div>

          </div>

        </div>

      </div>
    </>
  );
}