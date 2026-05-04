"use client";
import { useCart } from "@/context/CartContext";
import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function CartSidebar() {
  const { cart, removeFromCart, increaseQty, decreaseQty, isCartOpen, closeCart, total } = useCart();
  const router = useRouter();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* DARK OVERLAY */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-40"
          />

          {/* CART SIDEBAR */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[450px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* HEADER */}
            <div className="flex justify-between items-center px-8 py-6 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Your Bag</h2>
                <p className="text-sm text-gray-500 font-medium">{cart.length} items selected</p>
              </div>
              <button
                onClick={closeCart}
                className="p-2 hover:rotate-90 transition-transform duration-300 bg-gray-50 rounded-full text-gray-400 hover:text-black"
              >
                <X size={24} />
              </button>
            </div>

            {/* CART ITEMS */}
            <div className="flex-1 overflow-y-auto px-8 py-4 custom-scrollbar">
              {cart.length > 0 ? (
                <div className="space-y-8">
                  {cart.map((item, idx) => (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={`${item.productId}-${item.color}-${item.size}`}
                      className="flex gap-6 group"
                    >
                      {/* IMAGE */}
                      <div className="relative w-24 h-32 flex-shrink-0 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>

                      {/* DETAILS */}
                      <div className="flex flex-col flex-1 justify-between py-1">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="font-bold text-gray-800 text-[15px] uppercase tracking-tight line-clamp-1">
                              {item.name}
                            </h3>
                            <button 
                              onClick={() => removeFromCart(item.productId, item.color, item.size)}
                              className="text-gray-300 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                          
                          <div className="flex gap-3 mt-1.5">
                            <span className="text-[11px] font-bold bg-gray-100 px-2 py-0.5 rounded text-gray-600 uppercase">
                              {item.size}
                            </span>
                            <span className="text-[11px] font-bold bg-gray-100 px-2 py-0.5 rounded text-gray-600 uppercase">
                              {item.color}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          {/* Modern Quantity Selector */}
                          <div className="flex items-center bg-gray-50 rounded-full px-2 py-1 border border-gray-100">
                            <button
                              onClick={() => decreaseQty(item.productId, item.color, item.size)}
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white hover:shadow-sm transition"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                            <button
                              onClick={() => increaseQty(item.productId, item.color, item.size)}
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white hover:shadow-sm transition"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <p className="font-black text-gray-900">
                            Rs. {(item.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                    <ShoppingBag size={40} />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-gray-900">Your bag is empty</p>
                    <p className="text-gray-500 text-sm mt-1">Looks like you haven't added anything yet.</p>
                  </div>
                  <button 
                    onClick={closeCart}
                    className="mt-4 px-8 py-3 bg-black text-white rounded-full font-semibold text-sm hover:bg-gray-800 transition"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              )}
            </div>

            {/* FOOTER */}
            {cart.length > 0 && (
              <div className="p-8 border-t border-gray-100 bg-gray-50/50">
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-500 text-sm font-medium">
                    <span>Subtotal</span>
                    <span>PKR {total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-500 text-sm font-medium">
                    <span>Shipping</span>
                    <span className="text-green-600 font-bold uppercase text-[10px] bg-green-50 px-2 py-0.5 rounded">Calculated at checkout</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                    <span className="text-lg font-bold text-gray-900">Total Amount</span>
                    <span className="text-2xl font-black text-gray-900">PKR {total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid gap-3">
                  <button
                    className="group w-full bg-black text-white py-4 rounded-2xl shadow-xl shadow-black/10 font-bold tracking-wide hover:bg-gray-900 transition-all flex items-center justify-center gap-2"
                    onClick={() => {
                      closeCart();
                      router.push("/checkout");
                    }}
                  >
                    CHECKOUT NOW
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button
                    className="w-full py-4 rounded-2xl font-bold text-gray-600 hover:text-black hover:bg-gray-100 transition-all text-sm"
                    onClick={() => {
                      closeCart();
                      router.push("/cart");
                    }}
                  >
                    EDIT SHOPPING BAG
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}