"use client";
import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import { useCart } from "@/context/CartContext";
import { MoveRight, Plus } from "lucide-react";
import { motion } from "framer-motion";

export default function MainCategoryPage() {
  const params = useParams();
  const { main } = params;
  const { addToCart, setIsCartOpen } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH PRODUCTS FROM API ---
  useEffect(() => {
    async function fetchMainProducts() {
      try {
        setLoading(true);
        const url = `/api/products?main=${encodeURIComponent(main)}`;
        const res = await fetch(url);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Main Category Fetch Error:", err);
      } finally {
        setTimeout(() => setLoading(false), 800);
      }
    }
    if (main) fetchMainProducts();
  }, [main]);

  // --- DYNAMIC SUB-COLLECTIONS LOGIC ---
  const dynamicSubCollections = useMemo(() => {
    const allSubs = products.map((p) => p.subcategory).filter(Boolean);
    const uniqueSubs = [...new Set(allSubs)];
    
    return uniqueSubs.map(subName => {
      const firstProductInSub = products.find(p => p.subcategory === subName);
      return {
        name: subName,
        image: firstProductInSub?.variants?.[0]?.images?.[0] || firstProductInSub?.image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000"
      };
    }).slice(0, 4);
  }, [products]);

  return (
    <div className="min-h-screen bg-[#fafafa] text-black selection:bg-black selection:text-white">
      <Navbar />
      <CartSidebar />

      {/* --- HERO SECTION --- */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-black">
        <motion.div 
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.6 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070')] bg-cover bg-center"
        />
        <div className="relative z-10 text-center px-6">
          <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-[10px] font-black tracking-[0.6em] text-white/70 uppercase mb-4">
            Spring Summer Collection 2026
          </motion.p>
          <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="text-7xl md:text-[12rem] font-black text-white uppercase italic tracking-tighter leading-none">
            {main}<span className="text-zinc-500">.</span>
          </motion.h1>
        </div>
      </section>

      {/* --- DYNAMIC SUB-CATEGORY LINKS --- */}
      <section className="py-32 px-6 md:px-12 max-w-[1800px] mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="space-y-2">
            <h2 className="text-[10px] font-black tracking-[0.4em] uppercase text-zinc-400">Browse Universe</h2>
            <p className="text-4xl font-black italic uppercase">Curated Capsules</p>
          </div>
          <p className="max-w-md text-sm text-zinc-500 leading-relaxed text-right uppercase font-bold tracking-tighter">
            Exploring unique sub-segments of {main} through our dynamic archives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            [1,2,3,4].map(i => <div key={i} className="aspect-[4/5] bg-zinc-200 animate-pulse rounded-sm" />)
          ) : (
            dynamicSubCollections.map((sub, idx) => (
              /* FIX: Path match karne ke liye middle folder ki jagah 'collection' word use kiya */
              <Link key={idx} href={`/${main}/collection/${encodeURIComponent(sub.name.toLowerCase())}`}>
                <motion.div whileHover={{ y: -10 }} className="group relative aspect-[4/5] overflow-hidden bg-zinc-100 rounded-sm cursor-pointer">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/50 transition-colors z-10" />
                  <img 
                    src={sub.image} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                    alt={sub.name}
                  />
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-white">
                    <h3 className="text-2xl font-black uppercase italic tracking-tighter">{sub.name}</h3>
                    <div className="mt-4 flex items-center gap-2 overflow-hidden">
                      <span className="text-[10px] font-bold tracking-[0.2em] uppercase translate-y-10 group-hover:translate-y-0 transition-transform duration-500">View Pieces</span>
                      <MoveRight size={16} className="translate-y-10 group-hover:translate-y-0 transition-transform duration-500 delay-75" />
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* --- FEATURED PRODUCTS GRID --- */}
      <section className="py-20 px-6 md:px-12 bg-white">
        <div className="max-w-[1800px] mx-auto">
          <div className="flex justify-between items-center mb-16 border-b border-zinc-100 pb-10">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter">New Arrivals in {main}</h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              Total Archive: {products.length} Items
            </p>
          </div>

          {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-zinc-100 animate-pulse" />)}
              </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-20">
              {products.slice(0, 12).map((product) => (
                <FeaturedCard 
                  key={product._id} 
                  product={product} 
                  addToCart={addToCart} 
                  setIsCartOpen={setIsCartOpen}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FeaturedCard({ product, addToCart, setIsCartOpen }) {
  const variant = product.variants?.[0] || {};
  const price = variant.sizes?.[0]?.price || product.basePrice || 0;
  const image = variant.images?.[0] || product.image || "/placeholder.png";

  return (
    <div className="group">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f9f9f9]">
        <Link href={`/product/${product._id}`}>
          <img src={image} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" alt={product.name} />
        </Link>
        <button 
          onClick={() => {
            addToCart(product, variant.color, null, price, image);
            setIsCartOpen(true);
          }}
          className="absolute bottom-0 left-0 w-full bg-black text-white py-5 text-[10px] font-black uppercase tracking-[0.3em] translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex items-center justify-center gap-3"
        >
          Add to bag <Plus size={14} />
        </button>
      </div>
      <div className="mt-6 flex justify-between items-start px-1">
        <div className="space-y-1">
          <h3 className="text-xs font-black uppercase tracking-tight hover:text-zinc-500 transition-colors">
            <Link href={`/product/${product._id}`}>{product.name}</Link>
          </h3>
          <p className="text-[10px] text-zinc-400 font-bold tracking-[0.2em] uppercase">{product.subcategory || "General"}</p>
        </div>
        <p className="text-sm font-black italic">Rs. {price.toLocaleString()}</p>
      </div>
    </div>
  );
}