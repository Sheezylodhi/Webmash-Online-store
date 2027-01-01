"use client";
import { useEffect, useState, useMemo } from "react";
import { useParams, useSearchParams  } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import { useCart } from "@/context/CartContext";
import { SlidersHorizontal, X, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function MiddleCategoryPage() {
  const params = useParams();
  const { main, middle } = params;
  const { addToCart, setIsCartOpen } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({ price: "all", color: "all", sort: "newest" });
  const searchParams = useSearchParams();

const minPrice = searchParams.get("minPrice");
const maxPrice = searchParams.get("maxPrice");
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const url = `/api/products?main=${encodeURIComponent(main)}&middle=${encodeURIComponent(middle)}`;
        const res = await fetch(url);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setTimeout(() => setLoading(false), 600);
      }
    }
    if (main && middle) fetchProducts();
  }, [main, middle]);

  const processedProducts = useMemo(() => {
    let temp = [...products];
    if (activeFilters.price !== "all") {
      temp = temp.filter((p) => {
  const price = Number(
    p.variants?.[0]?.sizes?.[0]?.price ??
    p.basePrice ??
    0
  );

  if (minPrice && price < Number(minPrice)) return false;
  if (maxPrice && price > Number(maxPrice)) return false;

  return true;
});
    }
    if (activeFilters.sort === "atoz") temp.sort((a, b) => a.name.localeCompare(b.name));
    if (activeFilters.sort === "ztoa") temp.sort((a, b) => b.name.localeCompare(a.name));
    return temp;
}, [products, activeFilters, minPrice, maxPrice]);

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] selection:bg-black selection:text-white">
      <Navbar />
      <CartSidebar />

      <AnimatePresence>
        {isFilterOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsFilterOpen(false)} className="fixed inset-0 bg-black/20 backdrop-blur-md z-[100]" />
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-y-0 right-0 w-full sm:w-[400px] bg-white z-[110] p-10 shadow-[-20px_0_50px_rgba(0,0,0,0.05)]">
              <div className="flex flex-col h-full">
                <div className="flex justify-between items-center mb-16">
                  <h2 className="text-sm font-black tracking-[0.4em] uppercase">Refine Selection</h2>
                  <button onClick={() => setIsFilterOpen(false)} className="hover:rotate-90 transition-transform duration-300"><X size={24} strokeWidth={1} /></button>
                </div>
                <div className="flex-1 space-y-12">
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-400">Sort By</h3>
                    <div className="flex flex-col gap-3">
                      {['newest', 'atoz', 'ztoa'].map(opt => (
                        <button key={opt} onClick={() => setActiveFilters({...activeFilters, sort: opt})} className={`text-left text-sm uppercase tracking-widest py-2 border-b transition-colors ${activeFilters.sort === opt ? 'border-black font-bold' : 'border-zinc-100 text-zinc-400'}`}>
                          {opt.replace('to', ' to ')}
                        </button>
                      ))}
                    </div>
                  </section>
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-400">Price Filter</h3>
                    <div className="space-y-4">
                      {['all', '0-5000', '5001-15000', '15000+'].map(range => (
                        <label key={range} className="flex items-center gap-4 cursor-pointer group">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${activeFilters.price === range ? 'border-black bg-black' : 'border-zinc-300'}`}>
                            {activeFilters.price === range && <div className="w-1.5 h-1.5 bg-white rounded-full"/>}
                          </div>
                          <input type="radio" className="hidden" name="price" onChange={() => setActiveFilters({...activeFilters, price: range})} />
                          <span className={`text-[11px] uppercase tracking-widest ${activeFilters.price === range ? 'font-bold' : 'text-zinc-500'}`}>{range === 'all' ? 'All Pieces' : `PKR ${range}`}</span>
                        </label>
                      ))}
                    </div>
                  </section>
                </div>
                <button onClick={() => setIsFilterOpen(false)} className="w-full bg-black text-white py-5 text-[11px] font-black uppercase tracking-[0.3em] hover:bg-zinc-800 transition-all">Apply Selection</button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="pt-32 pb-20 px-6 md:px-12">
        <div className="max-w-[1600px] mx-auto mb-20">
          <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-6">
            <Link href="/" className="hover:text-black">Home</Link>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <span className="text-black">{main}</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
            <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-6xl md:text-8xl font-black uppercase tracking-tighter italic leading-none">{middle}<span className="text-zinc-200">/</span></motion.h1>
            <div className="flex items-center gap-10 border-b border-zinc-100 pb-4 md:pb-0 md:border-none">
              <div className="hidden lg:block text-right">
                <span className="text-[10px] block font-black text-zinc-400 tracking-widest uppercase">Archive</span>
                <span className="text-xl font-black italic">{processedProducts.length} Items</span>
              </div>
              <button onClick={() => setIsFilterOpen(true)} className="group flex items-center gap-4 bg-[#f8f8f8] px-8 py-4 rounded-full border border-zinc-200 hover:border-black transition-all">
                <span className="text-[10px] font-black uppercase tracking-widest text-black">Filter Archive</span>
                <SlidersHorizontal size={14} className="group-hover:rotate-180 transition-transform duration-700" />
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-12">
              {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-zinc-50 animate-pulse rounded-lg" />)}
            </div>
          ) : processedProducts.length === 0 ? (
            <div className="h-[40vh] flex items-center justify-center border border-dashed border-zinc-200">
               <p className="text-xs font-black uppercase tracking-[0.5em] text-zinc-400">No pieces found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-24">
              {processedProducts.map((product, idx) => (
                <EliteProductCard key={product._id || idx} product={product} index={idx} addToCart={addToCart} setIsCartOpen={setIsCartOpen} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function EliteProductCard({ product, index, addToCart, setIsCartOpen }) {
  const variant = product.variants?.[0] || {};
  const price = variant.sizes?.[0]?.price || product.basePrice || 0;
  const image = variant.images?.[0] || product.image || "/placeholder.png";

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (index % 4) * 0.1, duration: 0.8 }} className="group">
      <div className="relative overflow-hidden bg-[#f4f4f4] aspect-[3/4]">
        <Link href={`/product/${product._id}`} className="block h-full w-full">
          <img src={image} alt={product.name} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
        </Link>
        <div className="absolute top-4 right-4 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500">
          <button onClick={() => { addToCart(product, variant.color, null, price, image); setIsCartOpen(true); }} className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-2xl hover:bg-black hover:text-white transition-colors">
            <Plus size={20} />
          </button>
        </div>
        <div className="absolute bottom-6 left-6"><span className="bg-white/90 backdrop-blur-md text-black px-3 py-1 text-[8px] font-black uppercase tracking-widest">Exclusive</span></div>
      </div>
      <div className="mt-8 space-y-3">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="text-[11px] font-black uppercase tracking-widest group-hover:underline underline-offset-4 decoration-1">{product.name}</h3>
            <p className="text-[9px] text-zinc-400 font-bold tracking-widest uppercase">{product.subcategory || "Limited Release"}</p>
          </div>
          <span className="text-xs font-black italic">PKR {price.toLocaleString()}</span>
        </div>
      </div>
    </motion.div>
  );
}