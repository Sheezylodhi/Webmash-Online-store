"use client";
import { useEffect, useState } from "react";
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Eye, 
  Search, 
  User, 
  Mail, 
  MapPin, 
  Calendar,
  X
} from "lucide-react";

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null); // For Detail View
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const token = localStorage.getItem("adminToken");
    try {
      const r = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      setOrders(d.orders || []);
    } catch (err) {
      console.error("Order Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const markDelivered = async (id) => {
    const token = localStorage.getItem("adminToken");
    const res = await fetch("/api/admin/orders/deliver", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ orderId: id })
    });
    const data = await res.json();
    if (data.success) {
      setOrders(prev => prev.map(o => o._id === id ? { ...o, deliveryStatus: "delivered" } : o));
      if(selectedOrder?._id === id) setSelectedOrder({...selectedOrder, deliveryStatus: "delivered"});
      alert("✅ Status updated and confirmation email sent!");
    }
  };
  const updateStatus = async (id, newStatus) => {
  const token = localStorage.getItem("adminToken");
  const res = await fetch("/api/admin/orders/deliver", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ orderId: id, status: newStatus })
  });
  const data = await res.json();
  if (data.success) {
    setOrders(prev => prev.map(o => o._id === id ? data.order : o));
    setSelectedOrder(data.order);
    alert(`✅ Order marked as ${newStatus}`);
  }
};

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Order Pipeline</h2>
          <p className="text-sm text-gray-500 font-medium">Manage fulfillment and track shipments</p>
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search by ID or Email..." 
            className="pl-12 pr-6 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl w-full md:w-80 focus:ring-2 focus:ring-blue-500 transition-all outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Table/List */}
      <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-50 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-400">Order Ref</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-400">Customer</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-400">Total Amount</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-400">Status</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredOrders.map((o) => (
                <tr key={o._id} className="hover:bg-gray-50/80 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-5 font-bold text-sm">#{o.orderNumber}</td>
                  <td className="px-6 py-5 text-sm text-gray-600 dark:text-gray-300">{o.email}</td>
                  <td className="px-6 py-5 font-black text-blue-600">PKR {o.totalAmount}</td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      o.deliveryStatus === "delivered" 
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30" 
                      : "bg-amber-100 text-amber-600 dark:bg-amber-900/30"
                    }`}>
                      {o.deliveryStatus}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => setSelectedOrder(o)}
                      className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-xl transition-all text-gray-400 hover:text-blue-600 border border-transparent hover:border-gray-100"
                    >
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filteredOrders.length === 0 && (
          <div className="p-20 text-center text-gray-400 font-medium">No orders found in the system.</div>
        )}
      </div>

      {/* --- ORDER DETAIL MODAL --- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={() => setSelectedOrder(null)} />
          
          <div className="bg-white dark:bg-[#0F1115] w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/20">
              <div>
                <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  Order Details <span className="text-blue-600 font-medium text-lg">#{selectedOrder.orderNumber}</span>
                </h3>
                <p className="text-xs text-gray-500 font-bold uppercase mt-1">Placed on: {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-sm hover:rotate-90 transition-all duration-300">
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8 overflow-y-auto space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Customer Info */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-gray-400 flex items-center gap-2">
                    <User size={14} /> Customer Profile
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl space-y-3">
                    <div className="flex items-center gap-3 text-sm font-bold">
                      <Mail size={16} className="text-blue-500" /> {selectedOrder.email}
                    </div>
                    <div className="flex items-start gap-3 text-sm text-gray-500 leading-relaxed">
                      <MapPin size={16} className="text-red-400 flex-shrink-0 mt-1" />
                      {selectedOrder.shippingAddress || "No address provided"}
                    </div>
                  </div>
                </div>

                {/* Status Card */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-gray-400 flex items-center gap-2">
                    <Truck size={14} /> Tracking Status
                  </h4>
                  <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-200 dark:shadow-none flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                       <span className="text-xs font-bold uppercase opacity-70 tracking-widest">Fulfillment</span>
                       <span className="bg-white/20 px-3 py-1 rounded-lg text-[10px] font-bold uppercase">{selectedOrder.paymentStatus}</span>
                    </div>
                    <div className="mt-4 text-3xl font-black capitalize">{selectedOrder.deliveryStatus}</div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
  <h4 className="text-xs font-black uppercase text-gray-400 flex items-center gap-2">
    <Truck size={14} /> Update Logistics
  </h4>
  <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-4 flex flex-col gap-3">
    <select 
      value={selectedOrder.deliveryStatus}
      onChange={(e) => updateStatus(selectedOrder._id, e.target.value)}
      className="bg-gray-50 dark:bg-gray-900 border-none rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="pending">Pending</option>
      <option value="processing">Processing</option>
      <option value="shipped">Shipped</option>
      <option value="delivered">Delivered (Mark as Paid)</option>
    </select>
    <div className="flex justify-between items-center px-2">
      <span className="text-[10px] font-bold uppercase opacity-50">Current Payment:</span>
      <span className={`text-[10px] font-black uppercase ${selectedOrder.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-orange-500'}`}>
        {selectedOrder.paymentStatus}
      </span>
    </div>
  </div>
</div>

              {/* Items Table */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase text-gray-400 flex items-center gap-2">
                  <Package size={14} /> Ordered Items
                </h4>
                <div className="border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800/50">
                      <tr>
                        <th className="px-6 py-4 text-left font-bold">Product</th>
                        <th className="px-6 py-4 text-center font-bold">Qty</th>
                        <th className="px-6 py-4 text-right font-bold">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-6 py-4">
                             <div className="font-bold">{item.name}</div>
                             <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">SKU: {item.productId?.substring(0,8)} | Size: {item.size}</div>
                          </td>
                          <td className="px-6 py-4 text-center font-medium">x{item.quantity}</td>
                          <td className="px-6 py-4 text-right font-bold">PKR {item.price}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 dark:bg-gray-800/20 font-black">
                       <tr>
                         <td colSpan="2" className="px-6 py-4 text-right uppercase tracking-wider text-xs">Total Amount Paid</td>
                         <td className="px-6 py-4 text-right text-lg text-blue-600">PKR {selectedOrder.totalAmount}</td>
                       </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-8 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-gray-50/50 dark:bg-gray-800/20">
              {selectedOrder.deliveryStatus !== "delivered" && (
                <button 
                  onClick={() => markDelivered(selectedOrder._id)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 rounded-2xl shadow-lg shadow-emerald-100 transition-all flex items-center gap-2"
                >
                  <CheckCircle size={18} /> Mark as Delivered
                </button>
              )}
              <button 
                onClick={() => setSelectedOrder(null)}
                className="px-8 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}