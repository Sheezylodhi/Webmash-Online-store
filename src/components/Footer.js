"use client";
import { Facebook, Instagram, Twitter, Linkedin, Send, MapPin, Phone, Mail } from "lucide-react";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white pt-20   pb-10 px-6 md:px-12 border-t border-white/5">
      <div className="max-w-[1400px] mx-auto">
        
        {/* TOP SECTION: NEWSLETTER */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pb-16 border-b border-white/10 mb-16">
          <div className="space-y-4">
            <h3 className="text-2xl md:text-3xl font-black tracking-tighter uppercase italic">Stay in the loop</h3>
            <p className="text-gray-400 text-sm max-w-md tracking-wide">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
          </div>
          <div className="flex items-end">
            <form className="flex w-full max-w-md border-b border-white/30 focus-within:border-white transition-colors pb-2">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="bg-transparent w-full outline-none text-sm py-2 placeholder:text-gray-600"
              />
              <button type="submit" className="hover:scale-110 transition-transform">
                <Send size={18} className="text-gray-400 hover:text-white" />
              </button>
            </form>
          </div>
        </div>

        {/* MIDDLE SECTION: LINKS & INFO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 text-[12px]">
          
          {/* Brand Bio */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-black text-3xl tracking-[ -0.05em] uppercase">MYSHOP<span className="text-gray-500">.</span></h3>
            <p className="text-gray-400 leading-relaxed max-w-sm tracking-wide">
              Elevating your everyday style with premium fabrics and timeless designs. Crafted in Pakistan, designed for the world.
            </p>
            <div className="flex gap-5">
              {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all duration-500">
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="font-bold tracking-[0.2em] uppercase text-gray-300">Shop</h4>
            <ul className="space-y-4 text-gray-500">
              {['Men', 'Women', 'New Arrivals', 'Best Sellers', 'Accessories'].map(item => (
                <li key={item} className="hover:text-white transition-colors cursor-pointer w-fit">{item}</li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-6">
            <h4 className="font-bold tracking-[0.2em] uppercase text-gray-300">Support</h4>
            <ul className="space-y-4 text-gray-500">
              {['Order Tracking', 'Shipping Policy', 'Returns & Exchanges', 'FAQs', 'Privacy Policy'].map(item => (
                <li key={item} className="hover:text-white transition-colors cursor-pointer w-fit">{item}</li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <h4 className="font-bold tracking-[0.2em] uppercase text-gray-300">Contact</h4>
            <ul className="space-y-4 text-gray-500">
              <li className="flex items-center gap-3">
                <Mail size={14} /> muhammadshahzaiblodhi@gmail.com
              </li>
              <li className="flex items-center gap-3">
                <Phone size={14} /> +92 305 3062245
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={14} /> Karachi, Pakistan
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM SECTION: COPYRIGHT & PAYMENTS */}
        <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-gray-600 text-[10px] tracking-widest uppercase">
            &copy; {new Date().getFullYear()} MyShop Studio. All rights reserved.
          </p>
          
          {/* Payment Icons Placeholder */}
          <div className="flex gap-4 opacity-30 grayscale hover:opacity-100 transition-opacity duration-700">
             <div className="w-10 h-6 bg-white/20 rounded" />
             <div className="w-10 h-6 bg-white/20 rounded" />
             <div className="w-10 h-6 bg-white/20 rounded" />
             <div className="w-10 h-6 bg-white/20 rounded" />
          </div>

          
        
        <p className="text-gray-600">
          Developed by{" "}
          <a href="https://my-agency-omega-two.vercel.app/" className="text-gray-300 font-semibold hover:text-gray-500 transition" target="_blank">
            WebmashLabs
          </a>
        </p>
      
        </div>
      </div>
    </footer>
  );
}