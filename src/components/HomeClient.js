"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import HomeProducts from "./HomeProducts";
import AuthModal from "@/components/AuthModal";

const banners = [
  { img: "/banner1.webp", title: "THE NEW STANDARD", subtitle: "Summer Collection 2026" },
  { img: "/banner2.webp", title: "ESSENTIAL WEAR", subtitle: "Up to 40% Off" },
  { img: "/banner3.webp", title: "TIMELESS CLASSICS", subtitle: "Crafted for Elegance" }
];

const featuredCats = [
  { name: "men", img: "/men.png", span: "md:col-span-2 md:row-span-2", desc: "Bold & Sharp" },
  { name: "women", img: "/women.png", span: "md:col-span-1 md:row-span-1", desc: "Graceful" },
  { name: "boys", img: "/boy.png", span: "md:col-span-1 md:row-span-1", desc: "Playful" },
  { name: "girls", img: "/girl1.png", span: "md:col-span-1 md:row-span-1", desc: "Modern Classics" },
];

export default function HomeClient({ products }) {
  const { status, data: session } = useSession();
  const [currentBanner, setCurrentBanner] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((p) => (p + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      const timer = setTimeout(() => setShowAuthModal(true), 4000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div className="bg-white selection:bg-black selection:text-white">
      
      {/* HERO SECTION */}
      <section className="relative w-full h-[85vh] lg:h-screen overflow-hidden mt-[65px]">
        {banners.map((item, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-[1500ms] ease-in-out ${
              index === currentBanner ? "opacity-100 scale-105" : "opacity-0 scale-100"
            }`}
          >
            <Image src={item.img} alt="banner" fill className="object-cover brightness-[0.7]" priority />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
              <p className="text-xs tracking-[0.6em] mb-4 uppercase">{item.subtitle}</p>
              <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-10 italic uppercase">{item.title}</h1>
              <button 
                onClick={() => router.push('/men')} 
                className="px-12 py-4 bg-white text-black font-bold text-[10px] tracking-[0.3em] hover:bg-black hover:text-white transition-all duration-500 uppercase"
              >
                Explore Collection
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* FEATURED CATEGORY BENTO GRID */}
      <section className="px-6 md:px-12 py-24">
        <div className="mb-10">
          <h2 className="text-3xl font-black italic tracking-tighter uppercase">Browse Categories</h2>
        </div>
        
        {/* Mobile Fix: h-auto with min-height on children ensures visibility */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-auto md:h-[800px]">
          {featuredCats.map((cat, i) => (
            <div 
              key={i} 
              onClick={() => router.push(`/${cat.name}`)}
              className={`relative group overflow-hidden cursor-pointer bg-zinc-100 min-h-[350px] md:min-h-full ${cat.span}`}
            >
              <Image 
                src={cat.img} 
                alt={cat.name} 
                fill 
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-[1.5s] group-hover:scale-110" 
              />
              
              {/* Overlay Gradient: Slightly darker on mobile for better text visibility */}
              <div className="absolute inset-0 bg-black/20 md:bg-black/10 group-hover:bg-black/40 transition-colors duration-500" />
              
              {/* Content */}
              <div className="absolute bottom-8 left-8 text-white z-10">
                <p className="text-[10px] tracking-widest uppercase mb-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  {cat.desc}
                </p>
                <h3 className="text-3xl font-black tracking-tighter uppercase italic">
                  {cat.name}
                </h3>
                <div className="mt-2 h-[2px] w-0 bg-white group-hover:w-full transition-all duration-500" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MAIN PRODUCTS SECTION */}
      <HomeProducts products={products} />

      {/* MEMBERSHIP BANNER */}
      <section className="px-6 md:px-12 py-20">
        <div className="relative h-[450px] w-full bg-black flex items-center justify-center text-center overflow-hidden">
            <Image src="/banner2.webp" fill className="object-cover opacity-40 scale-110 grayscale" alt="offer" />
            <div className="relative z-10 space-y-6 px-4">
                <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter italic">THE INSIDER CLUB</h2>
                <p className="text-white/70 max-w-md mx-auto text-sm tracking-wide">Sign up to unlock early access to drops and a 15% discount on your first order.</p>
                <button onClick={() => setShowAuthModal(true)} className="bg-white text-black px-10 py-4 text-[11px] font-bold tracking-[0.2em] hover:invert transition-all">JOIN NOW</button>
            </div>
        </div>
      </section>

      {/* AUTH MODAL */}
      <AuthModal 
        isOpen={showAuthModal && !session} 
        onClose={() => setShowAuthModal(false)} 
      />

      {/* FEATURES SECTION */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {[
            { icon: "🚚", title: "Worldwide Shipping", desc: "Fast & Reliable" },
            { icon: "✨", title: "Premium Quality", desc: "Crafted with care" },
            { icon: "🔄", title: "15-Day Return", desc: "No questions asked" },
            { icon: "📞", title: "24/7 Support", desc: "Ready to help" }
          ].map((item, i) => (
            <div key={i} className="space-y-3 group cursor-default">
              <div className="text-3xl mb-4 group-hover:scale-125 transition-transform duration-300 inline-block">{item.icon}</div>
              <h4 className="text-[11px] font-black tracking-[0.2em] uppercase">{item.title}</h4>
              <p className="text-[10px] text-gray-400 tracking-wider uppercase">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}