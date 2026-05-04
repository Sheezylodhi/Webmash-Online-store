"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Mail, Lock, User, ArrowRight, ArrowLeft, Loader2 } from "lucide-react"; // Install lucide-react if not already
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setShowOtp(true);
      }
    } catch (err) {
      setError("Failed to send OTP. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, otp }),
      });
      const data = await res.json();
      if (data.success) {
        router.push("/login?verified=true");
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] flex flex-col selection:bg-black selection:text-white font-sans">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center px-6 py-24 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-neutral-100 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-neutral-100 blur-[100px]" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[440px] w-full"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <motion.div 
              initial={{ scale: 0.8 }} 
              animate={{ scale: 1 }} 
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-black text-white mb-6 shadow-xl shadow-black/10"
            >
              {showOtp ? <ShieldCheck size={20} /> : <User size={20} />}
            </motion.div>
            <h1 className="text-4xl font-normal tracking-tight text-black mb-3">
              {showOtp ? "Verify account" : "Create account"}
            </h1>
            <p className="text-neutral-500 text-sm">
              {showOtp ? (
                <span>We've sent a code to <span className="text-black font-medium">{form.email}</span></span>
              ) : (
                "Enter your details to join our premium community"
              )}
            </p>
          </div>

          {/* Form Container */}
          <div className="bg-white border border-neutral-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl p-8 md:p-10 backdrop-blur-sm">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: "auto" }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-50/50 border border-red-100 rounded-xl p-4 mb-6"
                >
                  <p className="text-[13px] text-red-600 flex items-center gap-2 font-medium">
                    <span className="w-1 h-1 rounded-full bg-red-600" /> {error}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {!showOtp ? (
              <form onSubmit={handleSignup} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 ml-1">Full Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors" size={16} />
                      <input 
                        type="text" 
                        required 
                        className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all text-[15px]" 
                        placeholder="Zeeshan Ali"
                        value={form.name} 
                        onChange={(e) => setForm({ ...form, name: e.target.value })} 
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 ml-1">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors" size={16} />
                      <input 
                        type="email" 
                        required 
                        className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all text-[15px]" 
                        placeholder="name@company.com"
                        value={form.email} 
                        onChange={(e) => setForm({ ...form, email: e.target.value })} 
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 ml-1">Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors" size={16} />
                      <input 
                        type="password" 
                        required 
                        className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all text-[15px]" 
                        placeholder="••••••••"
                        value={form.password} 
                        onChange={(e) => setForm({ ...form, password: e.target.value })} 
                      />
                    </div>
                  </div>
                </div>

                <button 
                  disabled={loading} 
                  className="w-full py-4 bg-black text-white rounded-2xl text-[13px] font-medium uppercase tracking-[0.15em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all disabled:opacity-70 active:scale-[0.98] shadow-lg shadow-black/10"
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <>Continue <ArrowRight size={16} /></>}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="space-y-8">
                <div className="space-y-6">
                  <div className="flex justify-center gap-2">
                    <input 
                      type="text" 
                      maxLength="6" 
                      required 
                      autoFocus
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl text-center text-3xl font-light tracking-[0.4em] py-5 outline-none focus:bg-white focus:border-black transition-all" 
                      placeholder="000000" 
                      value={otp} 
                      onChange={(e) => setOtp(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <button 
                    disabled={loading} 
                    className="w-full py-4 bg-black text-white rounded-2xl text-[13px] font-medium uppercase tracking-[0.15em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all disabled:opacity-70 active:scale-[0.98]"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : "Verify & Complete"}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowOtp(false)} 
                    className="w-full py-2 text-[11px] font-semibold uppercase tracking-widest text-neutral-400 hover:text-black transition-colors flex items-center justify-center gap-2"
                  >
                    <ArrowLeft size={12} /> Go back to edit
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="mt-10 text-center text-[13px] text-neutral-500">
            Already have an account?{" "}
            <button 
              onClick={() => router.push("/login")}
              className="text-black font-semibold hover:underline underline-offset-4 decoration-black/20 transition-all"
            >
              Sign in
            </button>
          </p>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}