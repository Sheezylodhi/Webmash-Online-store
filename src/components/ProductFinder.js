"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/category");
        const data = await res.json();

        if (res.ok && Array.isArray(data)) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Category fetch error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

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

  async function findProducts(e) {
    e.preventDefault();

    setError("");

    if (!main || searching) return;

    if (
      minPrice !== "" &&
      maxPrice !== "" &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setError("Maximum price must be greater than minimum price.");
      return;
    }

    setSearching(true);

    try {
      const params = new URLSearchParams();

      params.set("main", main);

      if (middle) params.set("middle", middle);
      if (sub) params.set("sub", sub);

      if (minPrice !== "") {
        params.set("minPrice", minPrice);
      }

      if (maxPrice !== "") {
        params.set("maxPrice", maxPrice);
      }

      const res = await fetch(
        `/api/products?${params.toString()}`,
        { cache: "no-store" }
      );

      const products = await res.json();

      if (!res.ok || !Array.isArray(products)) {
        throw new Error("Product search failed");
      }

      // No matching products
      if (products.length === 0) {
        setError(
          "No products found in this category within your selected price range. Please try another range."
        );
        return;
      }

      // Matching products found
      const priceParams = new URLSearchParams();

      if (minPrice !== "") {
        priceParams.set("minPrice", minPrice);
      }

      if (maxPrice !== "") {
        priceParams.set("maxPrice", maxPrice);
      }

      let path = `/${encodeURIComponent(main)}`;

      if (middle) {
        path += `/${encodeURIComponent(middle)}`;
      }

      if (middle && sub) {
        path += `/${encodeURIComponent(sub)}`;
      }

      const query = priceParams.toString();

      setOpen(false);

      router.push(`${path}${query ? `?${query}` : ""}`);

    } catch (error) {
      console.error("Product search error:", error);

      setError("Something went wrong. Please try again.");
    } finally {
      setSearching(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">

      <div className="relative w-full max-w-lg bg-white p-6 md:p-9 shadow-2xl max-h-[90vh] overflow-y-auto">

        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-5 text-2xl text-gray-500 hover:text-black"
          aria-label="Close"
        >
          ×
        </button>

        <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-gray-500 mb-2">
          Personalized Shopping
        </p>

        <h2 className="text-3xl md:text-4xl font-black italic tracking-tighter uppercase">
          Find Your Style
        </h2>

        <p className="text-sm text-gray-500 mt-2 mb-6">
          Select your preferences to discover matching products.
        </p>

        <form onSubmit={findProducts} className="space-y-4">

          {/* MAIN CATEGORY */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
              Main Category
            </label>

            <select
              required
              value={main}
              onChange={(e) => {
                setMain(e.target.value);
                setMiddle("");
                setSub("");
                setError("");
              }}
              className="w-full border border-gray-300 bg-white p-3 text-sm"
            >
              <option value="">Select Category</option>
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="boys">Boys</option>
              <option value="girls">Girls</option>
            </select>
          </div>

          {/* MIDDLE CATEGORY */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
              Product Type
            </label>

            <select
              value={middle}
              disabled={!main || loading}
              onChange={(e) => {
                setMiddle(e.target.value);
                setSub("");
                setError("");
              }}
              className="w-full border border-gray-300 bg-white p-3 text-sm disabled:bg-gray-100"
            >
              <option value="">
                {loading ? "Loading..." : "Select Product Type"}
              </option>

              {middleCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* SUBCATEGORY */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
              Subcategory
            </label>

            <select
              value={sub}
              disabled={!middle}
              onChange={(e) => {
                setSub(e.target.value);
                setError("");
              }}
              className="w-full border border-gray-300 bg-white p-3 text-sm disabled:bg-gray-100"
            >
              <option value="">Select Subcategory</option>

              {subcategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* PRICE RANGE */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
              Price Range
            </label>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                placeholder="Min Price"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setError("");
                }}
                className="w-full border border-gray-300 p-3 text-sm"
              />

              <input
                type="number"
                min={minPrice || 0}
                placeholder="Max Price"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setError("");
                }}
                className="w-full border border-gray-300 p-3 text-sm"
              />
            </div>
          </div>

          {/* NO PRODUCTS FOUND MESSAGE */}
          {error && (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <p className="font-bold mb-1">
                No Matching Products
              </p>

              <p>{error}</p>
            </div>
          )}

          {/* SEARCH BUTTON */}
          <button
            type="submit"
            disabled={!main || searching}
            className="w-full bg-black text-white py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-zinc-800 transition disabled:opacity-40"
          >
            {searching ? "Searching..." : "Find My Products →"}
          </button>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full text-sm text-gray-500 hover:text-black"
          >
            Skip for now
          </button>

        </form>
      </div>
    </div>
  );
}