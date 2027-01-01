"use client";
import { useEffect, useState, useMemo } from "react";
import { useParams, useSearchParams  } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import { useCart } from "@/context/CartContext";
import { SlidersHorizontal, X, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SubCategoryPage() {
  const params = useParams();
  const { main, middle, sub } = params;
  const { addToCart, setIsCartOpen } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({ price: "all", color: "all" });
  const searchParams = useSearchParams();

const minPrice = searchParams.get("minPrice");
const maxPrice = searchParams.get("maxPrice");

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        let url = `/api/products?main=${encodeURIComponent(main)}&sub=${encodeURIComponent(sub)}`;
       if (middle) {
  url += `&middle=${encodeURIComponent(middle)}`;
}
        const res = await fetch(url);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setTimeout(() => setLoading(false), 800);
      }
    }
    if (main && sub) fetchProducts();
  }, [main, middle, sub]);

const filteredProducts = useMemo(() => {
  let temp = [...products];

  // Product Finder Price Filter
  temp = temp.filter((p) => {
    const price = Number(
      p.variants?.[0]?.sizes?.[0]?.price ??
      p.basePrice ??
      0
    );

    if (minPrice && price < Number(minPrice)) {
      return false;
    }

    if (maxPrice && price > Number(maxPrice)) {
      return false;
    }

    return true;
  });

  // Existing Price Filter
  if (activeFilters.price !== "all") {
    temp = temp.filter((p) => {
      const price = Number(
        p.variants?.[0]?.sizes?.[0]?.price ??
        p.basePrice ??
        0
      );

      if (activeFilters.price === "0-2000")
        return price <= 2000;

      if (activeFilters.price === "2001-5000")
        return price > 2000 && price <= 5000;

      if (activeFilters.price === "5000+")
        return price > 5000;

      return true;
    });
  }

  return temp;
}, [products, activeFilters, minPrice, maxPrice]);

  return (
    <div className="min-h-screen bg-[#fafafa] text-black selection:bg-black selection:text-white overflow-x-hidden">
      <Navbar />
      <CartSidebar />

      <AnimatePresence>
        {isFilterOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110]"
            />
            <motion.aside 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-full sm:w-[450px] bg-white z-[120] p-12 shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-center mb-20">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black uppercase italic leading-none">Refine</h2>
                  <p className="text-[10px] text-gray-400 tracking-[0.4em] uppercase font-bold">Personalize your view</p>
                </div>
                <button onClick={() => setIsFilterOpen(false)} className="w-12 h-12 rounded-full border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all duration-500">
                  <X size={20}/>
                </button>
              </div>

              <div className="flex-1 space-y-12">
                <FilterSection title="Price Range (PKR)">
                   <div className="grid grid-cols-2 gap-3">
                    {['all', '0-2000', '2001-5000', '5000+'].map(range => (
                      <button 
                        key={range} 
                        onClick={() => setActiveFilters({...activeFilters, price: range})}
                        className={`py-4 text-[10px] font-black tracking-widest uppercase border transition-all ${activeFilters.price === range ? 'bg-black text-white border-black' : 'border-gray-100 text-gray-400 hover:border-black'}`}
                      >
                        {range === 'all' ? 'View All' : range}
                      </button>
                    ))}
                  </div>
                </FilterSection>
              </div>

              <button onClick={() => setIsFilterOpen(false)} className="w-full bg-black text-white py-6 text-xs font-black tracking-[0.3em] uppercase hover:bg-zinc-800 transition-colors">
                Show Results ({filteredProducts.length})
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <header className="pt-40 px-6 md:px-16 pb-20 border-b border-gray-100">
        <div className="max-w-[1800px] mx-auto">
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4">
              <nav className="flex items-center gap-2 text-[10px] font-black tracking-[0.3em] text-gray-400 uppercase">
                <span>{main}</span> 
                {middle && middle !== "collection" && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-gray-300"/> 
                    <span>{middle}</span>
                  </>
                )}
              </nav>
              <h1 className="text-7xl md:text-[10rem] font-black tracking-tighter uppercase italic leading-[0.8] text-black">
                {sub}<span className="text-zinc-200">.</span>
              </h1>
            </div>

            <div className="flex items-center gap-8 border-t md:border-t-0 pt-8 md:pt-0">
               <div className="hidden md:block text-right">
                  <p className="text-[10px] font-black tracking-widest text-gray-400 uppercase">Total Curation</p>
                  <p className="text-2xl font-black italic">{filteredProducts.length} Items</p>
               </div>
               <button onClick={() => setIsFilterOpen(true)} className="group flex items-center gap-4 bg-black text-white px-8 py-5 rounded-full hover:scale-105 transition-all active:scale-95 shadow-xl">
                 <span className="text-[11px] font-black tracking-[0.2em] uppercase">Filter & Sort</span>
                 <SlidersHorizontal size={16} className="group-hover:rotate-180 transition-transform duration-500" />
               </button>
            </div>
          </motion.div>
        </div>
      </header>

      <main className="px-6 md:px-16 py-20 max-w-[1800px] mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-20">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <LuxurySkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-24">
            {filteredProducts.map((p, index) => (
              <ProductCard 
                key={p._id || index} 
                product={p} 
                index={index} 
                addToCart={addToCart} 
                setIsCartOpen={setIsCartOpen} 
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function FilterSection({ title, children }) {
  return (
    <div className="space-y-6">
      <h4 className="text-[11px] font-black tracking-[0.3em] uppercase text-black">{title}</h4>
      {children}
    </div>
  );
}

function ProductCard({ product, index, addToCart, setIsCartOpen }) {
  const [selectedSize, setSelectedSize] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  const variant = product.variants?.[0] || {};
  const mainImg = variant.images?.[0] || product.image || "/placeholder.png";
  const hoverImg = variant.images?.[1] || mainImg;

  // Sizes List
  const sizes = variant.sizes || [];

  const handleQuickAdd = (sizeObj) => {
    if (sizeObj.stock <= 0) return;
    
    setSelectedSize(sizeObj.size);
    setIsAdding(true);
    
    addToCart(product, variant.color, sizeObj.size, sizeObj.price, mainImg);
    
    setTimeout(() => {
      setIsAdding(false);
      setIsCartOpen(true);
    }, 500);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (index % 4) * 0.1 }} className="group">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#efefef] transition-all duration-700 ease-in-out">
        <Link href={`/product/${product._id}`} className="block w-full h-full">
          <img src={mainImg} alt={product.name} className="object-cover w-full h-full transition-transform duration-[1.5s] group-hover:scale-110 group-hover:opacity-0" />
          <img src={hoverImg} alt={product.name} className="absolute inset-0 object-cover w-full h-full scale-125 opacity-0 transition-all duration-[1.2s] group-hover:scale-100 group-hover:opacity-100" />
        </Link>

        {/* Quick Add Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
          <div className="space-y-3">
            <p className="text-[9px] text-white/60 font-black tracking-[0.2em] uppercase text-center">Select Size</p>
            <div className="flex flex-wrap justify-center gap-2">
              {sizes.map((s, idx) => (
                <button
                  key={idx}
                  disabled={s.stock <= 0}
                  onClick={() => handleQuickAdd(s)}
                  className={`
                    min-w-[40px] h-10 text-[10px] font-black transition-all duration-300 border
                    ${s.stock <= 0 
                      ? 'bg-transparent border-white/10 text-white/20 cursor-not-allowed' 
                      : 'bg-white text-black border-white hover:bg-black hover:text-white hover:border-black'}
                    ${selectedSize === s.size ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : ''}
                  `}
                >
                  {s.size}
                </button>
              ))}
            </div>
            <div className="pt-2">
                <div className="w-full h-10 border border-white/20 flex items-center justify-center text-white text-[9px] font-black tracking-[0.3em] uppercase opacity-50">
                   {isAdding ? "Adding..." : <><ShoppingBag size={12} className="mr-2"/> Quick Selection</>}
                </div>
            </div>
          </div>
        </div>

        <div className="absolute top-6 left-6">
          <span className="bg-black text-white text-[8px] font-black tracking-[0.3em] uppercase px-3 py-1">New Drop</span>
        </div>
      </div>

      <div className="mt-8 space-y-2 px-2">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-sm font-black uppercase tracking-tight group-hover:text-zinc-500 transition-colors">{product.name}</h3>
            <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">{product.subcategory || "Limited Edition"}</p>
          </div>
          <p className="text-sm font-black italic">
            Rs. {(sizes[0]?.price || product.basePrice || 0).toLocaleString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function LuxurySkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="aspect-[3/4] bg-zinc-200" />
      <div className="space-y-3">
        <div className="h-4 bg-zinc-200 w-3/4" />
        <div className="h-4 bg-zinc-200 w-1/4" />
      </div>
    </div>
  );
}