"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@/context/UserContext";
import { ShoppingBag, User, Menu, X, ChevronRight, ChevronLeft, Search, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, login } = useUser();
  const { cart, setIsCartOpen } = useCart();
  const { data: session, status } = useSession();

  const [scrolled, setScrolled] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [activeMain, setActiveMain] = useState(null); // Level 1 (Men, Women...)
  const [activeMiddle, setActiveMiddle] = useState(null); // Level 2 (Clothing, Shoes...)
  const [categories, setCategories] = useState([]);

  // Handle Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user && !user) {
      login({ id: session.user.id, name: session.user.name, email: session.user.email }, null);
    }
  }, [status, session]);

  useEffect(() => {
    fetch("/api/categories").then((res) => res.json()).then(setCategories);
  }, []);

  const mainCategories = ["men", "women", "boys", "girls"];
  const getMiddle = (main) => [...new Set(categories.filter((c) => c.mainCategory?.toLowerCase() === main).map((c) => c.middleCategory))];
  const getSub = (main, middle) => categories.filter((c) => c.mainCategory?.toLowerCase() === main && c.middleCategory === middle);

  const resetMobileNav = () => {
    setMobileNav(false);
    setActiveMain(null);
    setActiveMiddle(null);
  };

  return (
    <>
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 ease-in-out ${
        scrolled ? "h-[70px] bg-white shadow-[0_2px_20px_rgba(0,0,0,0.04)]" : "h-[90px] bg-white/50 backdrop-blur-md"
      }`}>
        <div className="max-w-[1800px] mx-auto h-full flex items-center justify-between px-6 md:px-12">
          
          {/* LEFT: MOBILE MENU & DESKTOP LINKS */}
          <div className="flex items-center gap-8 flex-1">
            <button className="lg:hidden group" onClick={() => setMobileNav(true)}>
              <Menu size={24} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
            </button>

            <div className="hidden lg:flex gap-10 text-[11px] font-bold tracking-[0.25em] uppercase">
              {mainCategories.map((main) => (
                <div key={main} className="relative group flex items-center h-[90px]">
                  <span className="cursor-pointer hover:text-neutral-400 transition-colors relative">
                    {main}
                    <motion.span 
                      className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-black group-hover:w-full transition-all duration-500"
                    />
                  </span>

                  {/* DESKTOP MEGA MENU */}
                  <div className="absolute left-[-100px] top-[90px] w-[100vw] bg-white border-t border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.08)] opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]">
                    <div className="max-w-7xl mx-auto grid grid-cols-6 gap-12 px-12 py-16">
                      {getMiddle(main).slice(0, 4).map((middle) => (
                        <div key={middle} className="space-y-6">
                          <Link href={`/${main}/${middle.toLowerCase()}`} className="font-black text-[12px] tracking-[0.15em] block uppercase text-black hover:italic transition-all">
                            {middle}
                          </Link>
                          <div className="flex flex-col gap-3">
                            {getSub(main, middle).map((sub) => (
                              <Link key={sub._id} href={`/${main}/${middle.toLowerCase()}/${encodeURIComponent(sub.subcategory)}`} className="text-[12px] text-neutral-400 hover:text-black hover:translate-x-1 transition-all duration-300">
                                {sub.subcategory}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                      
                      <div className="col-span-2 grid grid-cols-2 gap-4 border-l border-gray-100 pl-12">
                         <div className="space-y-4">
                            <div className="aspect-[3/4] bg-neutral-100 overflow-hidden rounded-sm">
                               <img src={`/cat-${main}.jpg`} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="New" />
                            </div>
                            <p className="text-[10px] font-bold tracking-widest uppercase">New Arrivals</p>
                         </div>
                         <div className="flex flex-col justify-end pb-4">
                            <h3 className="text-2xl font-serif italic leading-tight mb-4">The {main} Edit 2026</h3>
                            <Link href={`/${main}`} className="text-[10px] font-black border-b border-black w-fit pb-1 hover:text-neutral-400 hover:border-neutral-400 transition-all">DISCOVER</Link>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CENTER: LOGO */}
          <div className="flex-[0.5] text-center">
            <Link href="/" className="text-2xl md:text-3xl font-black tracking-[0.4em] uppercase">
              MYSHOP<span className="text-[10px] align-top ml-1 font-light tracking-normal underline">®</span>
            </Link>
          </div>

          {/* RIGHT: ACTIONS */}
          <div className="flex items-center justify-end gap-3 md:gap-7 flex-1">
            <div className="hidden sm:flex items-center bg-neutral-50 px-4 py-2 rounded-full border border-transparent hover:border-neutral-200 transition-all group">
              <Search size={16} className="text-neutral-400 group-hover:text-black" />
              <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none text-[12px] ml-2 w-0 group-hover:w-32 transition-all duration-500" />
            </div>

            <button className="hidden md:block hover:scale-110 transition-transform">
              <Heart size={20} strokeWidth={1.2} />
            </button>
            
            <button 
              onClick={() => { if (!user) router.push("/login"); else router.push("/profile"); }} 
              className="flex items-center gap-2 hover:opacity-50 transition-all"
            >
              <User size={20} strokeWidth={1.2} />
              <span className="hidden xl:block text-[10px] font-bold tracking-widest uppercase">Account</span>
            </button>

            <button onClick={() => setIsCartOpen(true)} className="relative group flex items-center gap-2">
              <div className="relative">
                <ShoppingBag size={20} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-black text-white w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </div>
              <span className="hidden xl:block text-[10px] font-bold tracking-widest uppercase">Cart</span>
            </button>
          </div>
        </div>
      </nav>

      {/* MOBILE NAV WITH DRILL-DOWN SLIDE */}
      <AnimatePresence>
        {mobileNav && (
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-0 z-[200] bg-white flex flex-col overflow-hidden"
          >
            {/* Header with Back Button */}
            <div className="p-6 flex justify-between items-center border-b border-neutral-50">
                <div className="flex items-center gap-2 min-w-[40px]">
                    {activeMain && (
                        <button 
                            onClick={() => activeMiddle ? setActiveMiddle(null) : setActiveMain(null)}
                            className="p-1 hover:bg-neutral-100 rounded-full transition-colors"
                        >
                            <ChevronLeft size={24} strokeWidth={1.5} />
                        </button>
                    )}
                </div>
                <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-neutral-800">
                    {!activeMain ? "Menu" : activeMiddle ? activeMiddle : activeMain}
                </p>
                <button onClick={resetMobileNav} className="min-w-[40px] flex justify-end">
                  <X size={28} strokeWidth={1.2} />
                </button>
            </div>
            
            <div className="flex-1 relative">
                {/* LEVEL 1: MAIN */}
                <motion.div 
                    animate={{ x: activeMain ? "-100%" : "0%" }}
                    transition={{ type: "tween", duration: 0.4 }}
                    className="absolute inset-0 p-8 space-y-8 overflow-y-auto"
                >
                    {mainCategories.map((m) => (
                        <div 
                          key={m} 
                          onClick={() => setActiveMain(m)} 
                          className="flex justify-between items-center text-4xl font-black tracking-tighter uppercase italic hover:text-neutral-500 cursor-pointer"
                        >
                            {m}
                            <ChevronRight size={24} strokeWidth={1} className="text-neutral-300" />
                        </div>
                    ))}
                    <div className="pt-10 border-t border-neutral-50 space-y-6">
                        <Link href="/profile" onClick={resetMobileNav} className="block text-[12px] font-bold tracking-[0.2em] uppercase">My Account</Link>
                        <Link href="/wishlist" onClick={resetMobileNav} className="block text-[12px] font-bold tracking-[0.2em] uppercase">Wishlist</Link>
                        <Link href="/support" onClick={resetMobileNav} className="block text-[12px] font-bold tracking-[0.2em] uppercase">Support</Link>
                    </div>
                </motion.div>

                {/* LEVEL 2: MIDDLE (Clothing, Shoes...) */}
                <motion.div 
                    initial={{ x: "100%" }}
                    animate={{ x: activeMain && !activeMiddle ? "0%" : activeMiddle ? "-100%" : "100%" }}
                    transition={{ type: "tween", duration: 0.4 }}
                    className="absolute inset-0 p-8 space-y-6 bg-white overflow-y-auto"
                >
                    {activeMain && getMiddle(activeMain).map((mid) => (
                        <div 
                            key={mid} 
                            onClick={() => setActiveMiddle(mid)}
                            className="flex justify-between items-center text-xl font-bold uppercase tracking-widest cursor-pointer border-b border-neutral-50 pb-4"
                        >
                            {mid}
                            <ChevronRight size={20} className="text-neutral-300" />
                        </div>
                    ))}
                    {activeMain && (
                         <Link href={`/${activeMain}`} onClick={resetMobileNav} className="block text-[11px] font-black underline uppercase pt-4">
                            Shop All {activeMain}
                         </Link>
                    )}
                </motion.div>

                {/* LEVEL 3: SUBS (T-shirts, Jeans...) */}
                <motion.div 
                    initial={{ x: "100%" }}
                    animate={{ x: activeMiddle ? "0%" : "100%" }}
                    transition={{ type: "tween", duration: 0.4 }}
                    className="absolute inset-0 p-8 space-y-5 bg-white overflow-y-auto"
                >
                    {activeMain && activeMiddle && getSub(activeMain, activeMiddle).map((sub) => (
                        <Link 
                            key={sub._id}
                            href={`/${activeMain}/${activeMiddle.toLowerCase()}/${encodeURIComponent(sub.subcategory)}`}
                            onClick={resetMobileNav}
                            className="block text-lg text-neutral-500 hover:text-black transition-colors"
                        >
                            {sub.subcategory}
                        </Link>
                    ))}
                    <div className="pt-6 border-t border-neutral-50">
                        <Link 
                            href={`/${activeMain}/${activeMiddle?.toLowerCase()}`}
                            onClick={resetMobileNav}
                            className="text-[11px] font-black underline uppercase"
                        >
                            Explore {activeMiddle}
                        </Link>
                    </div>
                </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}