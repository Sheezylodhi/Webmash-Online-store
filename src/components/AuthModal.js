"use client";
import { X, Mail, Globe } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthModal({ isOpen, onClose }) {
  const router = useRouter();

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    // Isse login ke baad user wapis usi page par aayega jahan wo tha
    await signIn("google", { callbackUrl: window.location.origin });
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      >
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-[400px] overflow-hidden relative shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-gray-100"
        >
          {/* Close Button */}
          <button 
            className="absolute top-6 right-6 p-2 hover:bg-gray-50 rounded-full transition-colors z-20" 
            onClick={onClose}
          >
            <X size={18} className="text-gray-400 hover:text-black" />
          </button>

          <div className="p-10 pt-16 text-center">
            {/* Minimal Logo/Icon */}
            <div className="mb-8 flex justify-center">
              <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center text-xl font-serif italic">
                A
              </div>
            </div>

            <h2 className="text-2xl font-black tracking-tighter mb-2 uppercase">The Insider Club</h2>
            <p className="text-gray-400 text-[11px] uppercase tracking-[0.2em] mb-10">
              Luxury Access & Early Drops
            </p>

            <div className="space-y-4">
              {/* Google Button */}
              <button 
                onClick={handleGoogleLogin}
                className="group flex items-center justify-between w-full px-6 py-4 border border-gray-200 hover:border-black transition-all duration-300 relative"
              >
                <Globe size={16} className="text-gray-400 group-hover:text-black transition-colors" />
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Continue with Google</span>
                <div className="w-4" /> {/* Spacer for symmetry */}
              </button>

              <div className="flex items-center gap-4 py-2">
                <div className="h-[1px] bg-gray-100 flex-1" />
                <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">OR</span>
                <div className="h-[1px] bg-gray-100 flex-1" />
              </div>

              {/* Email Login Button */}
              <button 
                onClick={() => {
                  onClose();
                  router.push("/login");
                }}
                className="group flex items-center justify-between w-full px-6 py-4 bg-black text-white hover:bg-neutral-800 transition-all duration-300"
              >
                <Mail size={16} className="text-gray-400 group-hover:text-white transition-colors" />
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Login with Email</span>
                <div className="w-4" />
              </button>
            </div>

            <p className="mt-10 text-[9px] text-gray-400 leading-relaxed uppercase tracking-wider">
              By joining, you agree to our <br />
              <span className="text-black underline cursor-pointer">Terms</span> & <span className="text-black underline cursor-pointer">Privacy Policy</span>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}