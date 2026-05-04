"use client";
import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, ShieldCheck, CreditCard, Truck, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { XCircle } from "lucide-react"; // Error icon ke liye

export default function CheckoutPage() {
  const { cart, total, clearCart } = useCart();
  const { data: session } = useSession();
  const [stockError, setStockError] = useState("")
  const router = useRouter();
  
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [showBilling, setShowBilling] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", phone: "", address: "", city: "", country: "Pakistan",
    billingAddress: "", billingCity: "", billingCountry: "Pakistan",
  });

  useEffect(() => {
    const localToken = localStorage.getItem("token");
    if (localToken) setToken(localToken);
    
    if (session?.user?.email) {
      // Agar session hai toh session ID use karein, warna token ko empty rehne dein (Guest)
      setToken(session.user.id || "google-user");
      setForm((prev) => ({ 
        ...prev, 
        name: prev.name || session.user.name || "", 
        email: prev.email || session.user.email || "" 
      }));
    }
  }, [session]);

  // Dynamic Shipping Logic
  const shippingCost = paymentMethod === "card" ? 0 : form.city?.toLowerCase() === "karachi" ? 200 : 500;
  const grandTotal = total + shippingCost;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

 const handleCheckout = async () => {
    setStockError(""); // Purana error clear karein
    if (!form.email || !form.name || !form.phone || !form.address || !form.city) {
      return alert("Please fill all required shipping fields!");
    }

    setLoading(true);
    try {
      const payload = { 
        ...form, 
        cart, 
        total: grandTotal, 
        paymentMethod, 
        token: token || "guest" 
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (res.status === 400 || data.error) {
        setStockError(data.error); // 🔥 Yahan error message set hoga
        setLoading(false);
        // Page ke top par scroll karwa dein taaki error dikhe
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (data.url) { 
        window.location.href = data.url;
      } else if (data.orderId) { 
        clearCart();
        router.push(`/success?orderId=${data.orderId}&cod=1`);
      }
    } catch (err) {
      setStockError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* HEADER - Minimalist */}
      <header className="border-b py-6 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <Link href="/" className="text-2xl font-black tracking-tighter uppercase">My Shop</Link>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <span className="text-black">CART</span>
            <ChevronRight size={14} />
            <span className="text-black underline underline-offset-4">CHECKOUT</span>
            <ChevronRight size={14} />
            <span>SUCCESS</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-80px)]">
        
        {/* LEFT SIDE: FORM (60%) */}
        <div className="flex-[0.6] p-6 lg:p-12 border-r border-gray-100">
          <div className="max-w-xl ml-auto">

            {stockError && (
              <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 shrink-0">
                  <XCircle size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-red-900">Inventory Issue</p>
                  <p className="text-xs text-red-600">{stockError}</p>
                </div>
                <button onClick={() => setStockError("")} className="ml-auto text-red-400 hover:text-red-600">
                   <XCircle size={16} />
                </button>
              </div>
            )}
            
            {/* Contact */}
            <section className="mb-10">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-lg font-bold">Contact Information</h2>
                {!session && <Link href="/login" className="text-sm underline text-gray-500">Log in for faster checkout</Link>}
              </div>
              <input
                name="email" value={form.email} onChange={handleChange}
                placeholder="Email Address"
                className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition"
              />
            </section>

            {/* Shipping */}
            <section className="mb-10">
              <h2 className="text-lg font-bold mb-4">Shipping Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name" className="col-span-2 w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none" />
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone (e.g. 0300...)" className="col-span-2 w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none" />
                <input name="address" value={form.address} onChange={handleChange} placeholder="Apartment, suite, etc." className="col-span-2 w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none" />
                <input name="city" value={form.city} onChange={handleChange} placeholder="City" className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none" />
                <select name="country" className="w-full p-4 rounded-xl border border-gray-200 bg-white">
                  <option>Pakistan</option>
                </select>
              </div>
            </section>

            <section className="mb-10 p-4 bg-gray-50 rounded-2xl border border-gray-100">
               <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={showBilling} 
                    onChange={() => setShowBilling(!showBilling)} 
                    className="w-5 h-5 accent-black"
                  />
                  <span className="text-sm font-bold">Use a different billing address</span>
               </label>

               {showBilling && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 animate-in fade-in duration-300">
                    <input name="billingName" onChange={handleChange} placeholder="Billing Name" className="col-span-2 w-full p-4 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-black outline-none" />
                    <input name="billingAddress" onChange={handleChange} placeholder="Billing Address" className="col-span-2 w-full p-4 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-black outline-none" />
                    <input name="billingCity" onChange={handleChange} placeholder="Billing City" className="w-full p-4 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-black outline-none" />
                  </div>
               )}
            </section>

            {/* Payment */}
            <section className="mb-10">
              <h2 className="text-lg font-bold mb-4">Payment Method</h2>
              <div className="grid grid-cols-1 gap-3">
                <div 
                  onClick={() => setPaymentMethod("card")}
                  className={`p-4 border-2 rounded-2xl cursor-pointer transition-all flex items-center justify-between ${paymentMethod === "card" ? "border-black bg-gray-50" : "border-gray-100 hover:border-gray-300"}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600"><CreditCard size={20}/></div>
                    <div>
                      <p className="font-bold text-sm">Online Payment (Card/Stripe)</p>
                      <p className="text-xs text-gray-500">Secure checkout via Stripe</p>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-4 ${paymentMethod === "card" ? "border-black" : "border-gray-300"}`} />
                </div>

                <div 
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-4 border-2 rounded-2xl cursor-pointer transition-all flex items-center justify-between ${paymentMethod === "cod" ? "border-black bg-gray-50" : "border-gray-100 hover:border-gray-300"}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-green-600"><Truck size={20}/></div>
                    <div>
                      <p className="font-bold text-sm">Cash on Delivery</p>
                      <p className="text-xs text-gray-500">Pay when you receive</p>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-4 ${paymentMethod === "cod" ? "border-black" : "border-gray-300"}`} />
                </div>
              </div>
            </section>

           <button
              onClick={handleCheckout}
              disabled={loading || cart.length === 0 || !!stockError}
              className={`w-full py-5 rounded-2xl font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-3 
                ${stockError 
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                  : "bg-black text-white hover:bg-gray-800 shadow-black/10"
                }`}
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : stockError ? (
                "UNAVAILABLE ITEMS"
              ) : (
                <>
                  {paymentMethod === "card" ? "PAY & COMPLETE ORDER" : "PLACE ORDER (COD)"}
                  <ShieldCheck size={20} />
                </>
              )}
            </button>
            <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
              <ShieldCheck size={12} /> Secure encrypted checkout
            </p>
          </div>
        </div>

        {/* RIGHT SIDE: SUMMARY (40%) */}
        <div className="flex-[0.4] bg-gray-50 p-6 lg:p-12">
          <div className="max-w-md mx-auto lg:sticky lg:top-32">
            <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
              <ShoppingBag size={22}/> Order Summary
            </h2>
            
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar mb-8">
              {cart.map((item) => (
                <div key={`${item.productId}-${item.color}`} className="flex gap-4">
                  <div className="relative w-20 h-24 bg-white rounded-xl overflow-hidden border border-gray-200">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <span className="absolute top-1 right-1 bg-black text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h4 className="text-sm font-bold uppercase tracking-tight line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-gray-500">{item.size} / {item.color}</p>
                    <p className="text-sm font-bold mt-1">PKR {item.price.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-6 border-t border-gray-200">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-black font-mono">PKR {total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600 items-center">
                <span className="flex items-center gap-1">Shipping <Truck size={14}/></span>
                <span className={`font-semibold font-mono ${shippingCost === 0 ? "text-green-600" : "text-black"}`}>
                  {shippingCost === 0 ? "FREE" : `PKR ${shippingCost}`}
                </span>
              </div>
              <div className="flex justify-between text-xl font-black pt-4 border-t border-black text-black">
                <span>TOTAL</span>
                <span className="font-mono text-2xl tracking-tighter">PKR {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-8 bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <p className="text-sm font-bold">Money Back Guarantee</p>
                    <p className="text-[11px] text-gray-500">7-day easy return if product is damaged.</p>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}