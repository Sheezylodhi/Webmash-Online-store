"use client";
import { 
  ArrowLeft, 
  Printer, 
  Truck, 
  CreditCard, 
  User, 
  MapPin, 
  Calendar, 
  Package,
  Clock,
  ExternalLink
} from "lucide-react";

export default function OrderDetailPage({ order, onBack, markDelivered }) {
  if (!order) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight">Order #{order.orderNumber}</h1>
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                order.deliveryStatus === "delivered" 
                ? "bg-emerald-100 text-emerald-600" 
                : "bg-amber-100 text-amber-600"
              }`}>
                {order.deliveryStatus}
              </span>
            </div>
            <p className="text-gray-500 text-sm font-medium flex items-center gap-2 mt-1">
              <Calendar size={14} /> Placed on {new Date(order.createdAt).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl font-bold text-sm hover:bg-gray-50 shadow-sm transition-all"
          >
            <Printer size={18} /> Print Invoice
          </button>
          {order.deliveryStatus !== "delivered" && (
            <button 
              onClick={() => markDelivered(order._id)}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
            >
              <CheckCircle size={18} /> Ship Order
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Order Items & Pricing */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Items Card */}
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-black text-lg flex items-center gap-2">
                <Package className="text-blue-600" size={20} /> Order Inventory
              </h3>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{order.items?.length || 0} Items</span>
            </div>
            
            <div className="divide-y divide-gray-50 dark:divide-gray-800">
              {order.items?.map((item, index) => (
                <div key={index} className="p-8 flex items-center gap-6 hover:bg-gray-50/50 transition-colors">
                  <div className="h-24 w-20 bg-gray-100 dark:bg-gray-800 rounded-2xl flex-shrink-0 overflow-hidden border border-gray-100">
                     {/* Image can be added here if available in order items */}
                     <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <ImageIcon size={24} />
                     </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white uppercase tracking-tight">{item.name}</h4>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-[10px] font-black text-gray-500 uppercase">
                        Size: {item.size}
                      </div>
                      <div className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-[10px] font-black text-gray-500 uppercase">
                        Qty: {item.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-black text-lg">
                    ${(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="p-8 bg-gray-50/50 dark:bg-gray-800/30 space-y-3">
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900">${order.totalAmount}</span>
              </div>
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Shipping Fee</span>
                <span className="font-bold text-emerald-600">FREE</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <span className="text-xl font-black">Total Amount</span>
                <span className="text-3xl font-black text-blue-600">${order.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Customer & Delivery Info */}
        <div className="space-y-8">
          
          {/* Customer Profile */}
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <h3 className="font-black text-lg flex items-center gap-2">
              <User className="text-blue-600" size={20} /> Customer Details
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center font-black text-blue-600 border border-blue-100">
                  {order.email?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{order.email?.split('@')[0]}</p>
                  <p className="text-xs font-medium text-gray-500">{order.email}</p>
                </div>
              </div>
            </div>

            <hr className="border-gray-50 dark:border-gray-800" />

            <div className="space-y-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Shipping Address</p>
              <div className="flex gap-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                <MapPin className="text-red-500 flex-shrink-0" size={18} />
                <span>{order.shippingAddress || "123 Business Ave, Suite 456, New York, NY 10001, USA"}</span>
              </div>
            </div>
          </div>

          {/* Payment & Logistics */}
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
             <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Logistics</h3>
                <Clock className="text-orange-500" size={20} />
             </div>

             <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                   <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Payment Gateway</p>
                   <div className="flex items-center justify-between font-bold text-sm">
                      <span className="flex items-center gap-2"><CreditCard size={16} /> Stripe / Card</span>
                      <span className="text-emerald-500 uppercase tracking-widest text-[10px] font-black">Verified</span>
                   </div>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                   <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Tracking ID</p>
                   <div className="flex items-center justify-between font-bold text-sm">
                      <span className="flex items-center gap-2"><Truck size={16} /> NEX-3920-XQ</span>
                      <ExternalLink size={14} className="text-gray-400" />
                   </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}