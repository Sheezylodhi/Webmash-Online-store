"use client";
import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import CartSidebar from "@/components/CartSidebar";
import Footer from "@/components/Footer";
import { Star, ShoppingBag, ShieldCheck, Truck, RotateCcw, ChevronDown, ImageIcon } from "lucide-react";
import { useCart } from "@/context/CartContext";
import Link from "next/link";

export default function ProductPage({ params: promiseParams }) {
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();
  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [selectedImage, setSelectedImage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [visibleReviews, setVisibleReviews] = useState(4);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSticky, setShowSticky] = useState(false);
  
  const params = use(promiseParams);

  useEffect(() => {
    let canceled = false;
    async function fetchProduct() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${params.id}`);
        const data = await res.json();
        if (canceled) return;
        if (!data || data.error) { setProduct(null); return; }

        setProduct(data);
        
        // Initial Selection Logic: Find first available variant and size
        const firstVariant = data.variants?.[0];
        if (firstVariant) {
          setSelectedColor(firstVariant.color);
          // Find first size that has stock > 0
          const availableSize = firstVariant.sizes?.find(s => s.stock > 0) || firstVariant.sizes?.[0];
          setSelectedSize(availableSize?.size || null);
          setSelectedPrice(availableSize?.price || data.basePrice);
          setSelectedImage(firstVariant.images?.[0] || data.image || "/placeholder.png");
        } else {
          setSelectedPrice(data.basePrice);
          setSelectedImage(data.image || "/placeholder.png");
        }

        try {
          const reviewsRes = await fetch(`/api/reviews?productId=${params.id}`);
          const reviewsData = await reviewsRes.json();
          setReviews(reviewsData?.reviews || []);
        } catch { setReviews([]); }

        if (data.mainCategory) {
          try {
            const relatedRes = await fetch(`/api/products/related?main=${data.mainCategory}&exclude=${data._id}`);
            const relatedData = await relatedRes.json();
            setRelated(relatedData || []);
          } catch { setRelated([]); }
        }
      } catch (err) { setProduct(null); }
      finally { if (!canceled) setLoading(false); }
    }
    fetchProduct();
    return () => { canceled = true; };
  }, [params.id]);

  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleAddToCart = (qty = 1) => {
    if (!product || isSoldOut) return;
    addToCart(product, selectedColor, selectedSize, selectedPrice, selectedImage, qty);
    setIsCartOpen(true);
  };

  if (loading) return <LuxuryShimmer />;
  if (!product) return <div className="h-screen flex items-center justify-center font-black italic uppercase">Archive Not Found.</div>;

  const currentVariant = product.variants?.find((v) => v.color === selectedColor) || product.variants?.[0];
  
  // Logic: Check if all sizes in current variant are out of stock
  const isVariantSoldOut = currentVariant?.sizes?.every((s) => s.stock <= 0);
  // Total Sold Out: If product has no stock at all in any variant
  const isSoldOut = product.variants?.every(v => v.sizes?.every(s => s.stock <= 0)) || isVariantSoldOut;

  return (
    <div className="bg-[#fafafa] min-h-screen selection:bg-black selection:text-white">
      <Navbar />
      <CartSidebar />

      <AnimatePresence>
        {showSticky && (
          <motion.div 
            initial={{ y: -100 }} animate={{ y: 0 }} exit={{ y: -100 }}
            className="fixed top-0 inset-x-0 bg-white/80 backdrop-blur-md z-[100] border-b border-zinc-100 py-4 px-6 hidden md:block"
          >
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <div className="flex items-center gap-4">
                <img src={selectedImage} className="w-12 h-12 object-cover rounded" alt="" />
                <div>
                  <p className="font-black text-xs uppercase italic">{product.name}</p>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase">Rs. {selectedPrice.toLocaleString()}</p>
                </div>
              </div>
              <button 
                disabled={isSoldOut}
                onClick={() => handleAddToCart(1)}
                className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${isSoldOut ? "bg-zinc-200 text-zinc-400 cursor-not-allowed" : "bg-black text-white hover:bg-zinc-800"}`}
              >
                {isSoldOut ? "Sold Out" : "Express Add +"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="pt-32 pb-20 px-6 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* --- LEFT: VISUALS --- */}
          <div className="lg:col-span-7 space-y-4">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="relative aspect-[4/5] overflow-hidden bg-zinc-100 rounded-sm group">
              <img src={selectedImage} alt={product.name} className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${isSoldOut ? "grayscale opacity-80" : ""}`} />
              {isSoldOut && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
                  <p className="bg-white text-black px-6 py-2 text-xs font-black uppercase tracking-tighter">Sold Out</p>
                </div>
              )}
              {product.discountPercent > 0 && !isSoldOut && (
                <div className="absolute top-6 left-6 bg-black text-white px-3 py-1 text-[10px] font-bold uppercase tracking-widest z-10">-{product.discountPercent}% OFF</div>
              )}
            </motion.div>
            
            <div className="grid grid-cols-5 gap-4">
              {(currentVariant?.images || []).map((img, idx) => (
                <button key={idx} onClick={() => setSelectedImage(img)} className={`aspect-square overflow-hidden border-2 transition-all ${selectedImage === img ? "border-black p-1" : "border-transparent opacity-60 hover:opacity-100"}`}>
                  <img src={img} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
            </div>
          </div>

          {/* --- RIGHT: PRODUCT INFO --- */}
          <div className="lg:col-span-5 space-y-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <p className="text-[10px] font-black tracking-[0.4em] text-zinc-400 uppercase">{product.mainCategory} / {product.subcategory}</p>
              <h1 className="text-5xl md:text-6xl font-black uppercase italic tracking-tighter leading-none">{product.name}</h1>
              <div className="flex items-baseline gap-4 pt-4">
                 <p className="text-3xl font-black italic">Rs. {selectedPrice.toLocaleString()}</p>
                 {product.discountPercent > 0 && (
                   <p className="text-xl text-zinc-300 line-through font-bold">Rs. {((selectedPrice * 100) / (100 - product.discountPercent)).toFixed(0)}</p>
                 )}
              </div>
            </motion.div>

            <p className="text-sm text-zinc-500 leading-relaxed font-medium max-w-md">{product.description}</p>

            {/* COLOR SELECTOR */}
            {product.variants?.length > 0 && (
              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Select Finish: <span className="text-black">{selectedColor}</span></p>
                <div className="flex gap-3">
                  {product.variants.map((v) => {
                    const variantOut = v.sizes?.every((s) => s.stock <= 0);
                    return (
                      <button
                        key={v.color}
                        onClick={() => {
                          setSelectedColor(v.color);
                          const firstAvailable = v.sizes?.find(s => s.stock > 0) || v.sizes?.[0];
                          setSelectedSize(firstAvailable?.size || null);
                          setSelectedPrice(firstAvailable?.price || product.basePrice);
                          setSelectedImage(v.images?.[0] || product.image);
                        }}
                        className={`relative w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center 
                          ${selectedColor === v.color ? "border-black scale-110" : "border-zinc-200"}
                          ${variantOut ? "opacity-40" : ""}`}
                      >
                        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: v.color.toLowerCase() }} />
                        {variantOut && <div className="absolute inset-0 flex items-center justify-center"><div className="w-full h-[1px] bg-zinc-400 rotate-45" /></div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SIZE SELECTOR */}
            {currentVariant?.sizes?.length > 0 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center max-w-xs">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Select Size</p>
                  <button className="text-[9px] font-black uppercase border-b border-black">Size Guide</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentVariant.sizes.map((s) => (
                    <button
                      key={s.size}
                      disabled={s.stock <= 0}
                      onClick={() => { setSelectedSize(s.size); setSelectedPrice(s.price); }}
                      className={`min-w-[70px] py-3 text-[10px] font-black border transition-all ${
                        selectedSize === s.size ? "bg-black text-white border-black" : 
                        s.stock <= 0 ? "bg-zinc-50 text-zinc-300 border-zinc-100 cursor-not-allowed line-through" : "bg-white border-zinc-200 hover:border-black"
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="flex flex-col gap-3 pt-6">
              <button
                disabled={isSoldOut}
                onClick={() => handleAddToCart(1)}
                className={`w-full py-6 text-[11px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-4 group
                  ${isSoldOut ? "bg-zinc-200 text-zinc-400 cursor-not-allowed border border-zinc-100" : "bg-black text-white hover:bg-zinc-800"}`}
              >
                {isSoldOut ? "Currently Unavailable" : "Deploy to Bag"}
                {!isSoldOut && <ShoppingBag size={14} className="group-hover:rotate-12 transition-transform" />}
              </button>
              <button
                disabled={isSoldOut}
                onClick={() => { handleAddToCart(1); setTimeout(() => router.push("/checkout"), 500); }}
                className={`w-full py-6 text-[11px] font-black uppercase tracking-[0.3em] transition-all border ${isSoldOut ? "bg-zinc-50 text-zinc-300 border-zinc-100 cursor-not-allowed" : "bg-white border-zinc-200 text-black hover:border-black"}`}
              >
                Instant Checkout
              </button>
            </div>

            {/* TRUST BADGES */}
            <div className="grid grid-cols-3 gap-4 pt-10 border-t border-zinc-100">
               <div className="flex flex-col items-center text-center gap-2"><Truck size={18} strokeWidth={1.5} /><span className="text-[9px] font-bold uppercase tracking-tighter">Fast Delivery</span></div>
               <div className="flex flex-col items-center text-center gap-2 border-x border-zinc-100"><RotateCcw size={18} strokeWidth={1.5} /><span className="text-[9px] font-bold uppercase tracking-tighter">7-Day Returns</span></div>
               <div className="flex flex-col items-center text-center gap-2"><ShieldCheck size={18} strokeWidth={1.5} /><span className="text-[9px] font-bold uppercase tracking-tighter">100% Original</span></div>
            </div>
          </div>
        </div>
           <div className="mt-32 pt-20 border-t border-zinc-100">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">Archive Intel</h2>
              <div className="flex items-center gap-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} className="fill-black" />)}
                </div>
                <p className="text-xs font-black uppercase tracking-widest">Based on {reviews.length} Verified Reviews</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {reviews.slice(0, visibleReviews).map((r) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }}
                key={r._id} 
                className="p-8 bg-white border border-zinc-100 rounded-sm space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={12} className={i < r.rating ? "fill-black" : "text-zinc-200"} />
                      ))}
                    </div>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-[12px] font-black uppercase italic tracking-wider">{r.name}</p>
                  <p className="text-sm text-zinc-500 leading-relaxed font-medium">"{r.text}"</p>
                  
                  {/* Review Images */}
                  {r.images && r.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {r.images.map((img, idx) => (
                        <div key={idx} className="w-20 h-24 bg-zinc-50 rounded-sm overflow-hidden border border-zinc-100">
                          <img src={img} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500 cursor-pointer" alt="Review" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {r.reply && (
                  <div className="mt-6 p-4 bg-zinc-50 border-l-2 border-black">
                    <p className="text-[9px] font-black uppercase tracking-widest mb-1">Response from Archive</p>
                    <p className="text-xs text-zinc-600 italic">{r.reply}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* View More Button */}
          {reviews.length > visibleReviews && (
            <div className="mt-12 flex justify-center">
              <button 
                onClick={() => setVisibleReviews(prev => prev + 4)}
                className="group flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] border-b-2 border-black pb-2 hover:gap-5 transition-all"
              >
                Load More Intel <ChevronDown size={14} className="group-hover:translate-y-1 transition-transform" />
              </button>
            </div>
          )}
        </div>
<div className="mt-32 pt-20 border-t border-zinc-100">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">Style With...</h2>
            <div className="h-[2px] flex-1 bg-zinc-100 mx-10 hidden md:block" />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {related.slice(0, 4).map((rp) => (
              <Link key={rp._id} href={`/product/${rp._id}`} className="group space-y-5">
                <div className="aspect-[3/4] overflow-hidden bg-zinc-100 relative rounded-sm">
                  <img 
                    src={rp.variants?.[0]?.images?.[0] || rp.image || "/placeholder.png"} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                    alt="" 
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                  <div className="absolute bottom-4 left-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                    <div className="bg-black text-white p-3">
                      <ShoppingBag size={14} />
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-black uppercase italic tracking-wider group-hover:text-zinc-500 transition-colors">{rp.name}</p>
                  <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest font-mono">Rs. {rp.basePrice.toLocaleString()}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
        {/* ... Rest of the components (Reviews, Related Products, etc.) */}
      </main>
      <Footer />
    </div>
  );
}

function LuxuryShimmer() {
  return (
    <div className="pt-40 px-6 max-w-7xl mx-auto space-y-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
        <div className="aspect-[4/5] bg-zinc-100 animate-pulse" />
        <div className="space-y-8 pt-10">
          <div className="h-4 bg-zinc-100 w-24 animate-pulse" />
          <div className="h-16 bg-zinc-100 w-full animate-pulse" />
          <div className="h-4 bg-zinc-100 w-2/3 animate-pulse" />
          <div className="h-24 bg-zinc-100 w-full animate-pulse" />
        </div>
      </div>
    </div>
  );
}