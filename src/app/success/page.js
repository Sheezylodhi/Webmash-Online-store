"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Confetti from "react-confetti";
import { CheckCircle, FileDown, MessageCircle, ArrowRight, Package, Truck, CreditCard } from "lucide-react";

export default function SuccessPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    async function loadOrder() {
      const params = new URLSearchParams(window.location.search);
      const session_id = params.get("session_id");
      const orderId = params.get("orderId");
      const isCod = params.get("cod");

      try {
        let res;
        if (session_id) {
          res = await fetch("/api/orders/confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id }),
          });
        } else if (orderId && isCod) {
          res = await fetch(`/api/orders/${orderId}`);
        } else {
          throw new Error("No valid order information found.");
        }

        const text = await res.text();
        if (!text) throw new Error("Server sent an empty response.");
        
        const data = JSON.parse(text);
        if (!res.ok) throw new Error(data.error || "Failed to load order");
        
        setOrder(data.order);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
        setTimeout(() => setShowConfetti(false), 6000);
      }
    }
    loadOrder();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="w-12 h-12 border-[3px] border-gray-200 border-t-black rounded-full animate-spin" />
      <p className="mt-4 text-sm font-medium text-gray-500 tracking-widest uppercase">Securing Order Details...</p>
    </div>
  );

  if (error || !order) return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl font-bold">!</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
        <p className="text-gray-500 mb-6">{error || "We couldn't retrieve your order."}</p>
        <button onClick={() => router.push('/')} className="w-full py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-all">
          Return to Store
        </button>
      </div>
    </div>
  );

  // --- Calculation Logic Start ---
  const items = order.items || [];
  // Products ka total price (Quantity ke sath)
  const itemsSubtotal = items.reduce((acc, it) => acc + (it.price * it.quantity), 0);
  // Order ke totalAmount mein shipping pehle se shamil hai, isliye minus karke shipping nikalenge
  const shippingCost = order.totalAmount - itemsSubtotal;
  // --- Calculation Logic End ---

  const etaDate = new Date();
  etaDate.setDate(etaDate.getDate() + 4);

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-20">
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} gravity={0.1} colors={['#000', '#444', '#888']} />}
      
      <div className="w-100 bg-white border-b border-gray-100 py-4 px-6 mb-8">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
            <span className="font-black text-xl tracking-tighter">YOURBRAND.</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order Confirmed</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Success Card */}
          <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 md:p-12 text-center border-b border-gray-50">
              <motion.div 
                initial={{ scale: 0 }} animate={{ scale: 1 }} 
                className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle className="text-white" size={40} strokeWidth={1.5} />
              </motion.div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-2">Your order is on its way.</h1>
              <p className="text-gray-500 font-medium">Order <span className="text-black">#{order.orderNumber}</span> • We've sent a confirmation to <span className="text-black">{order.email}</span></p>
            </div>

            <div className="grid md:grid-cols-3 gap-0 border-b border-gray-50">
                <div className="p-8 flex items-start gap-4 border-r border-gray-50">
                    <Package className="text-gray-400" size={24} />
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                        <p className="text-sm font-bold text-black uppercase">{order.paymentStatus}</p>
                    </div>
                </div>
                <div className="p-8 flex items-start gap-4 border-r border-gray-50">
                    <Truck className="text-gray-400" size={24} />
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Estimated Arrival</p>
                        <p className="text-sm font-bold text-black">{etaDate.toDateString()}</p>
                    </div>
                </div>
                <div className="p-8 flex items-start gap-4">
                    <CreditCard className="text-gray-400" size={24} />
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Payment Method</p>
                        <p className="text-sm font-bold text-black uppercase">{order.paymentMethod === "cod" ? "Cash" : "Stripe Online"}</p>
                    </div>
                </div>
            </div>

            <div className="p-8 md:p-12 grid md:grid-cols-2 gap-12">
              <div>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Shipping Address</h3>
                <div className="space-y-1 text-gray-600 leading-relaxed font-medium">
                  <p className="text-black font-bold">{order.customerName}</p>
                  <p>{order.address}</p>
                  <p>{order.city}, {order.country}</p>
                  <p className="pt-2">{order.phone}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Order Summary</h3>
                <div className="space-y-3">
                    <div className="flex justify-between text-gray-500 font-medium">
                        <span>Subtotal</span>
                        <span>PKR {itemsSubtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-500 font-medium items-center">
                        <span>Shipping</span>
                        {shippingCost > 0 ? (
                          <span className="text-black font-bold">PKR {shippingCost.toLocaleString()}</span>
                        ) : (
                          <span className="text-green-600 font-bold uppercase text-xs tracking-widest">Free</span>
                        )}
                    </div>
                    <div className="h-[1px] bg-gray-100 my-2" />
                    <div className="flex justify-between text-xl font-bold text-black">
                        <span>Total Paid</span>
                        <span>PKR {order.totalAmount?.toLocaleString()}</span>
                    </div>
                </div>
              </div>
            </div>
          </div>

          {/* Items Card */}
          <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-8">Items Ordered ({items.length})</h3>
            <div className="divide-y divide-gray-50">
              {items.map((it, i) => (
                <div key={i} className="py-6 flex gap-6 items-center first:pt-0 last:pb-0">
                  <div className="w-24 h-24 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-100">
                    <img src={it.image || "/placeholder.png"} className="w-full h-full object-cover" alt={it.name} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-bold text-gray-900 text-lg">{it.name}</p>
                    <div className="flex gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                        <span>Qty: {it.quantity}</span>
                        {it.size && <span>Size: {it.size}</span>}
                    </div>
                  </div>
                  <div className="font-bold text-gray-900">PKR {(it.price * it.quantity).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row gap-4 no-print pt-4">
            <button 
              onClick={() => router.push("/")} 
              className="flex-1 bg-black text-white px-8 py-5 rounded-2xl font-bold text-sm uppercase tracking-[0.2em] hover:bg-gray-800 transition-all flex items-center justify-center gap-2 group"
            >
              Continue Shopping <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex gap-4 flex-1">
                <button onClick={() => window.print()} className="flex-1 bg-white border border-gray-200 text-black px-6 py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                    <FileDown size={18} /> Invoice
                </button>
                <button onClick={() => window.open(`https://wa.me/?text=Order ${order.orderNumber} confirmed`, "_blank")} className="flex-1 bg-white border border-gray-200 text-black px-6 py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center justify-center gap-2 text-green-600">
                    <MessageCircle size={18} /> WhatsApp
                </button>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-12 text-center text-gray-400 text-[10px] font-bold uppercase tracking-[0.3em]">
        Safe & Secure Checkout • 24/7 Customer Support
      </div>
    </div>
  );
}