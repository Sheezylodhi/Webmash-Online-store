"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Printer
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then(res => res.json())
      .then(data => setOrder(data.order));
  }, [id]);

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }} 
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center"
          >
            <Package className="text-gray-300" size={32} />
          </motion.div>
          <p className="text-xs uppercase tracking-widest text-gray-400 animate-pulse">Fetching Order Details</p>
        </div>
      </div>
    );
  }

  // --- Logic: Checkout ke waqt shipping decide ho chuki hai ---
  const isFreeShipping = order.paymentMethod === 'card';

  // --- Logic: Tracking Steps ---
  const steps = [
    { label: "Confirmed", key: "pending" },
    { label: "Processing", key: "processing" },
    { label: "Shipped", key: "shipped" },
    { label: "Delivered", key: "delivered" },
  ];

  const getStepStatus = (stepKey, currentStatus) => {
    const statusOrder = ["pending", "processing", "shipped", "delivered"];
    const currentIndex = statusOrder.indexOf(currentStatus?.toLowerCase());
    const stepIndex = statusOrder.indexOf(stepKey);
    return stepIndex <= currentIndex ? "completed" : "pending";
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-black selection:bg-black selection:text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 pt-32 pb-24">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-12 print:hidden">
          <button
            onClick={() => router.push("/profile")}
            className="group flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-400 hover:text-black transition-colors"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Back to Orders
          </button>

          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-black pb-1 hover:text-gray-500 transition-all"
          >
            <Printer size={14} /> Print Invoice
          </button>
        </div>

        {/* Order Info Title */}
        <section className="mb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-light tracking-tight italic mb-3">Order #{order.orderNumber}</h1>
              <p className="text-gray-400 text-xs font-medium uppercase tracking-widest">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <div className="bg-black text-white px-6 py-3 rounded-2xl text-center">
                <p className="text-[9px] uppercase tracking-[0.2em] opacity-60 mb-1">Payable Amount</p>
                <p className="text-xl font-light italic">PKR {order.totalAmount.toLocaleString()}</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* LEFT: Items & Summary */}
          <div className="lg:col-span-8">
            <h3 className="text-[10px] uppercase tracking-widest font-black mb-8 border-b border-gray-100 pb-4">Shipment Items</h3>
            <div className="space-y-8">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-6 items-center">
                  <div className="w-20 h-24 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-bold">{item.name}</h4>
                    <p className="text-[10px] text-gray-400 uppercase mt-1 italic">{item.color} / {item.size}</p>
                    <p className="text-xs mt-2 font-medium text-gray-500">Qty: {item.quantity} × PKR {item.price.toLocaleString()}</p>
                  </div>
                  <div className="text-right text-sm font-black italic">
                    PKR {(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown - Based on Backend Total */}
            <div className="mt-12 bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100 space-y-4">
               <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-medium">Shipping Method</span>
                  <span className="font-bold uppercase text-[10px] tracking-widest">{order.paymentMethod === 'card' ? 'Standard (Prepaid)' : 'COD Service'}</span>
               </div>
               <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-medium">Shipping Charges</span>
                  {isFreeShipping ? (
                    <span className="text-emerald-600 font-black text-[10px] uppercase tracking-widest">Free (Card Discount)</span>
                  ) : (
                    <span className="font-bold text-xs uppercase">Included in Total</span>
                  )}
               </div>
               <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest">Grand Total</span>
                  <span className="text-2xl font-light italic">PKR {order.totalAmount.toLocaleString()}</span>
               </div>
            </div>
          </div>

          {/* RIGHT: Status & Address */}
          <div className="lg:col-span-4 space-y-8">
            {/* Tracking Journey */}
            <div className="bg-white border border-gray-100 p-8 rounded-[2.5rem] shadow-sm">
              <h3 className="text-[10px] uppercase tracking-widest font-black text-gray-400 mb-8">Order Journey</h3>
              <div className="space-y-10">
                {steps.map((step, idx) => {
                  const status = getStepStatus(step.key, order.deliveryStatus);
                  const isLast = idx === steps.length - 1;
                  return (
                    <div key={idx} className="flex gap-4 relative">
                      {!isLast && (
                        <div className={`absolute left-[7px] top-6 w-[1px] h-10 ${
                          getStepStatus(steps[idx + 1].key, order.deliveryStatus) === 'completed' ? 'bg-black' : 'bg-gray-100'
                        }`} />
                      )}
                      <div className={`w-4 h-4 rounded-full z-10 transition-all duration-700 ${
                        status === 'completed' ? 'bg-black scale-110 shadow-lg' : 'bg-gray-100'
                      }`} />
                      <div>
                        <p className={`text-[11px] font-black uppercase tracking-widest ${status === 'completed' ? 'text-black' : 'text-gray-300'}`}>
                          {step.label}
                        </p>
                        {status === 'completed' && <p className="text-[9px] text-gray-400 mt-1">{idx === 0 ? "Order Received" : "Verified"}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Destination Detail */}
            <div className="bg-[#111] text-white p-8 rounded-[2.5rem] shadow-xl">
               <h4 className="text-[9px] uppercase tracking-[0.3em] font-bold text-gray-500 mb-6">Delivery Address</h4>
               <div className="space-y-6">
                  <div>
                    <p className="text-sm font-bold italic text-white">{order.customerName}</p>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      {order.address},<br />
                      {order.city}, {order.country}
                    </p>
                  </div>
                  <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                     <div>
                        <p className="text-[9px] uppercase font-bold text-gray-500">Payment Status</p>
                        <p className={`text-[10px] font-bold mt-1 uppercase ${order.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-orange-400'}`}>
                          {order.paymentStatus}
                        </p>
                     </div>
                     <div className="text-right">
                        <p className="text-[9px] uppercase font-bold text-gray-500">Method</p>
                        <p className="text-[10px] font-bold mt-1 uppercase text-gray-300">{order.paymentMethod}</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}