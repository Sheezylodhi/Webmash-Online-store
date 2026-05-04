"use client";
import { motion } from "framer-motion";

export default function LegalLayout({ title, lastUpdated, children }) {
  return (
    <div className="bg-[#fafafa] min-h-screen pt-[120px] pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 md:p-16 shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-gray-100"
        >
          <p className="text-[10px] font-bold tracking-[0.3em] text-neutral-400 uppercase mb-4">
            Legal Documentation
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-2">
            {title}
          </h1>
          <p className="text-[11px] text-neutral-400 uppercase tracking-widest mb-12 pb-8 border-b border-gray-100">
            Last Updated: {lastUpdated}
          </p>

          <div className="prose prose-sm max-w-none text-neutral-600 leading-relaxed space-y-8">
            {children}
          </div>
          
          <div className="mt-16 pt-8 border-t border-gray-100 text-center">
            <p className="text-[10px] text-neutral-400 uppercase tracking-[0.2em]">
              Questions? Contact us at <span className="text-black font-bold">legal@myshop.com</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}