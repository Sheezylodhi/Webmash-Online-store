"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut, useSession } from "next-auth/react";
import { LogOut, Package, MapPin, Mail, ChevronRight, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState([]);
  const [address, setAddress] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Fetch Data
  useEffect(() => {
    if (status !== "authenticated") return;

    fetch("/api/orders/my-orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders || []));

    fetch("/api/address/my")
      .then((res) => res.json())
      .then((data) => {
        if (data.addresses?.length) {
          setAddress(data.addresses[0]);
        }
      });
  }, [status]);

  if (status === "loading") {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-8 h-8 border-2 border-black border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-black selection:bg-black selection:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        {/* TOP SECTION: User Identity */}
        <section className="mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-100 pb-10"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white">
                  <User size={24} strokeWidth={1.5} />
                </div>
                <div>
                  <h1 className="text-3xl font-light tracking-tight italic">
                    Hello, {session?.user?.name?.split(' ')[0] || 'User'}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-400 text-sm mt-1">
                    <Mail size={14} />
                    <span>{session?.user?.email}</span> 
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-2 px-6 py-2.5 border border-gray-200 rounded-full text-xs uppercase tracking-[0.2em] font-semibold hover:bg-black hover:text-white transition-all duration-300 group"
            >
              <LogOut size={14} className="group-hover:-translate-x-1 transition-transform" />
              Secure Logout
            </button>
          </motion.div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* LEFT: Order History */}
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-8">
              <Package size={20} strokeWidth={1.5} />
              <h2 className="text-xl font-medium tracking-tight">Order History</h2>
            </div>

            <div className="overflow-hidden border border-gray-100 rounded-2xl bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-400">Order ID</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-400">Date</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-400">Payment</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-400">Total</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-400">Order Status</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.length > 0 ? (
                      orders.map((o, i) => (
                        <motion.tr
                          key={o._id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.1 }}
                          onClick={() => router.push(`/orders/${o._id}`)}
                          className="group cursor-pointer hover:bg-gray-50/80 transition-colors"
                        >
                          <td className="px-6 py-5 text-sm font-medium">#{o.orderNumber}</td>
                          <td className="px-6 py-5 text-sm text-gray-500">
                            {new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="px-6 py-5">
                            <span className={`text-[10px] uppercase tracking-tighter font-bold px-2.5 py-1 rounded-full ${
                              o.paymentStatus === "paid" 
                              ? "bg-green-50 text-green-600" 
                              : "bg-orange-50 text-orange-600"
                            }`}>
                              {o.paymentStatus}
                            </span>
                          </td>
                          <td className="px-6 py-5">
  <div className="flex items-center gap-2">
    <div className={`w-2 h-2 rounded-full ${
      o.deliveryStatus === 'delivered' ? 'bg-emerald-500' : 
      o.deliveryStatus === 'shipped' ? 'bg-blue-500' : 'bg-amber-500'
    }`} />
    <span className="text-sm font-medium capitalize">{o.deliveryStatus}</span>
  </div>
</td>
                          <td className="px-6 py-5 text-sm font-semibold">PKR {o.totalAmount.toLocaleString()}</td>
                          <td className="px-6 py-5 text-right text-gray-300 group-hover:text-black transition-colors">
                            <ChevronRight size={18} />
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-20 text-center">
                          <p className="text-gray-400 font-light">No orders found in your history.</p>
                          <button onClick={() => router.push('/shop')} className="mt-4 text-xs font-bold uppercase underline underline-offset-4">Start Shopping</button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT: Account Details */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-8">
              <MapPin size={20} strokeWidth={1.5} />
              <h2 className="text-xl font-medium tracking-tight">Primary Address</h2>
            </div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-white border border-gray-100 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
            >
              {address ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">Full Name</p>
                    <p className="text-sm font-medium">{address.fullName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">Shipping Address</p>
                    <p className="text-sm leading-relaxed text-gray-600">
                      {address.address}<br />
                      {address.city}, {address.country}
                    </p>
                  </div>
                  <button
                    onClick={() => router.push("/profile/address")}
                    className="w-full mt-6 py-3 border border-black text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-black hover:text-white transition-all duration-300"
                  >
                    Manage Addresses
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-400 mb-6 font-light">No shipping address found.</p>
                  <button
                    onClick={() => router.push("/profile/address")}
                    className="w-full py-3 bg-black text-white text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-neutral-800 transition-all"
                  >
                    Add New Address
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}