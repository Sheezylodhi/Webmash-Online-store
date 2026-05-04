"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import ReviewForm from "@/components/ReviewForm";
import { Package, ShieldCheck, ArrowLeft } from "lucide-react";
import Link from "next/link";

function ReviewContent() {
  const searchParams = useSearchParams();
  const pid = searchParams.get("pid");
  const oid = searchParams.get("oid");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${pid}`);
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error("Product fetch error");
      } finally {
        setLoading(false);
      }
    };
    if (pid) fetchProduct();
  }, [pid]);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white dark:bg-[#050505]">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="font-black tracking-widest text-[10px] uppercase animate-pulse">Initializing Terminal...</p>
    </div>
  );

  // Safely get the first image from variants or main images
  const displayImage = product?.variants?.[0]?.images?.[0] || product?.images?.[0];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#050505] py-12 px-4">
      <div className="max-w-xl mx-auto space-y-6">
        
        {/* Back Button */}
        <Link href="/orders" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black dark:hover:text-white transition-colors">
          <ArrowLeft size={14} /> Back to Orders
        </Link>

        {/* Product Identity Card */}
        <div className="bg-white dark:bg-[#0A0A0A] p-5 rounded-[2.5rem] border border-gray-100 dark:border-white/5 flex items-center gap-6 shadow-xl shadow-black/[0.02]">
          <div className="h-24 w-24 bg-gray-50 dark:bg-white/5 rounded-3xl overflow-hidden flex-shrink-0 border border-gray-100 dark:border-white/10">
             {displayImage ? (
               <img src={displayImage} alt="product" className="h-full w-full object-cover" />
             ) : (
               <div className="h-full w-full flex items-center justify-center">
                 <Package className="text-gray-300" size={32} />
               </div>
             )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck size={14} className="text-blue-600" />
              <p className="text-[9px] font-black text-blue-600 uppercase tracking-[2px]">Verified Purchase</p>
            </div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white leading-tight line-clamp-2 italic tracking-tighter">
              {product?.name || "Product Archive"}
            </h2>
            <p className="text-xs text-gray-400 font-medium mt-1">Order Ref: #{oid?.slice(-6).toUpperCase()}</p>
          </div>
        </div>

        {/* The Review Form Component */}
        <ReviewForm productId={pid} orderId={oid} />
        
        <p className="text-center text-[9px] text-gray-400 font-bold uppercase tracking-[3px]">
          Your review will be public after moderation.
        </p>
      </div>
    </div>
  );
}

export default function ReviewSubmitPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-black"></div>}>
      <ReviewContent />
    </Suspense>
  );
}