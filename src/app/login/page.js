"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/context/UserContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { signIn } from "next-auth/react";
import { Mail, Lock, ArrowRight, Github } from "lucide-react"; // Icons for a modern touch

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useUser();

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (loading) return;
  setError("");
  setLoading(true);

  try {
    // 1. NextAuth ka signIn function use karein (credentials wala)
    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false, // Taake hum khud error handle karein aur redirect karein
    });

    if (res?.error) {
      // Agar NextAuth ke authorize function mein error aaya
      setError(res.error);
      setLoading(false);
    } else {
      // 2. Agar success ho jaye toh redirect karein
      // Note: login context update karne ki zaroorat nahi agar aap useSession() use karenge
      router.push("/profile");
      router.refresh(); 
    }
  } catch (err) {
    setError("Something went wrong. Please try again.");
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-white text-black flex flex-col selection:bg-black selection:text-white">
      <Navbar />

      <main className="flex-1 flex flex-col justify-center items-center px-6 pt-32 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[400px]"
        >
          {/* Header Section */}
          <div className="text-center mb-12">
            <h1 className="text-3xl font-light tracking-tight mb-3 italic">Welcome Back</h1>
            <p className="text-sm text-gray-500 uppercase tracking-widest font-medium">
              Sign in to continue
            </p>
          </div>

          <div className="space-y-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="group">
                <label className="text-[10px] uppercase tracking-[0.2em] text-gray-400 group-focus-within:text-black transition-colors duration-300">
                  Email Address
                </label>
                <div className="relative border-b border-gray-200 group-focus-within:border-black transition-all duration-500">
                  <input
                    type="email"
                    required
                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-gray-300"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="group">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gray-400 group-focus-within:text-black transition-colors duration-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => router.push("/forgot-password")}
                    className="text-[10px] uppercase tracking-tighter text-gray-400 hover:text-black transition-colors"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative border-b border-gray-200 group-focus-within:border-black transition-all duration-500">
                  <input
                    type="password"
                    required
                    className="w-full bg-transparent py-3 text-sm outline-none"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-red-500 font-medium text-center"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ gap: "12px" }}
                className="w-full h-12 bg-black text-white text-[11px] uppercase tracking-[0.3em] font-bold flex items-center justify-center gap-2 overflow-hidden relative group transition-all"
              >
                {loading ? (
                   <span className="flex items-center gap-2">
                     <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full" />
                     Authenticating
                   </span>
                ) : (
                  <>
                    Sign In <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-100"></div>
              <span className="flex-shrink mx-4 text-[10px] uppercase tracking-widest text-gray-300 font-bold">Or</span>
              <div className="flex-grow border-t border-gray-100"></div>
            </div>

            {/* Google Login */}
            <motion.button
              type="button"
              whileHover={{ backgroundColor: "#f9f9f9" }}
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="w-full h-12 border border-gray-200 text-[11px] uppercase tracking-[0.2em] font-bold flex items-center justify-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </motion.button>

            {/* Footer Link */}
            <p className="text-center text-[11px] text-gray-500 uppercase tracking-widest">
              No account?{" "}
              <button
                onClick={() => router.push("/signup")}
                className="text-black font-bold hover:underline underline-offset-4 decoration-1 transition-all"
              >
                Join the club
              </button>
            </p>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}