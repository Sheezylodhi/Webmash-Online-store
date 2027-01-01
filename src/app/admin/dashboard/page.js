"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/context/AdminContext"; // Hook import kiya
import { ClipboardList, DollarSign, ShoppingCart, Package, ArrowUpRight } from "lucide-react";
import AddSubcategory from "./AddSubcategory";
import AddProduct from "./AddProduct";
import OrdersTab from "./OrdersTab";
import ProductList from "./products/page";
import CategoryList from "./categories/page";
import Reports from "./Reports";
import AdminReviewsPage from "./AdminReviewsPage";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  XAxis, YAxis, CartesianGrid, AreaChart, Area
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

function StatCard({ title, value, icon, colorClass, trend }) {
  return (
    <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorClass} bg-opacity-10 dark:bg-opacity-20 transition-transform group-hover:scale-110`}>
            {icon}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <h3 className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{value}</h3>
          </div>
        </div>
        {trend && (
          <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded-full">
            <ArrowUpRight size={14} className="mr-0.5" /> {trend}
          </span>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { current } = useAdmin(); // Global state use ki
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Data loading logic wahi rahegi (useEffect)
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const token = localStorage.getItem("adminToken");
        const [ordersRes, productsRes] = await Promise.all([
          fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("/api/admin/products", { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        const ordersData = await ordersRes.json();
        const productsData = await productsRes.json();
        const finalOrders = ordersData.orders || ordersData || [];
        setOrders(Array.isArray(finalOrders) ? finalOrders : []);
        setProducts(Array.isArray(productsData) ? productsData : []);
      } catch (err) {
        console.error("Dashboard Load Error:", err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const computed = useMemo(() => {
    // ... Computed logic wahi rahegi ...
    const safeOrders = Array.isArray(orders) ? orders : [];
    const totalOrders = safeOrders.length;
    const earnings = safeOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
    let delivered = 0, pending = 0, cancelled = 0, paid = 0;
    safeOrders.forEach((o) => {
      if (o.deliveryStatus === "delivered") delivered++;
      else if (o.deliveryStatus === "cancelled") cancelled++;
      else pending++;
      if (o.paymentStatus === "paid") paid++;
    });
    const monthly = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString("default", { month: "short" });
      monthly[key] = 0;
    }
    safeOrders.forEach((o) => {
      const d = new Date(o.createdAt);
      if(!isNaN(d)) {
        const key = d.toLocaleString("default", { month: "short" });
        if (monthly[key] !== undefined) monthly[key] += Number(o.totalAmount) || 0;
      }
    });
    return {
      totalOrders, earnings, paid,
      lineData: Object.keys(monthly).map(k => ({ name: k, revenue: monthly[k] })),
      pieData: [{ name: "Delivered", value: delivered }, { name: "Pending", value: pending }, { name: "Cancelled", value: cancelled }]
    };
  }, [orders]);

  if (loading) return (
    <div className="h-[80vh] w-full flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-500 font-medium tracking-widest uppercase text-xs">Syncing Data...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto w-full space-y-10 animate-in fade-in duration-700">
      
      {/* Overview Section (Sirf dashboard tab par dikhegi) */}
      {current === "dashboard" && (
        <>
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-1">Overview</h2>
              <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white">Analytics</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block mr-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Systems Online</p>
                <p className="text-sm font-black text-emerald-500">Live Terminal</p>
              </div>
              <button className="px-6 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-xs font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
                Download Report
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Orders" value={computed.totalOrders} trend="+12.5%" icon={<ClipboardList className="text-blue-600" />} colorClass="bg-blue-600" />
            <StatCard title="Net Earnings" value={`PKR ${computed.earnings.toLocaleString()}`} trend="+8.2%" icon={<DollarSign className="text-emerald-600" />} colorClass="bg-emerald-600" />
            <StatCard title="Paid Invoices" value={computed.paid} trend="+4.1%" icon={<ShoppingCart className="text-amber-600" />} colorClass="bg-amber-600" />
            <StatCard title="Active SKUs" value={products.length} icon={<Package className="text-purple-600" />} colorClass="bg-purple-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
              <h3 className="text-lg font-black mb-8 uppercase tracking-widest text-gray-400">Revenue Growth</h3>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={computed.lineData}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                    <Tooltip contentStyle={{backgroundColor: '#000', borderRadius: '16px', border: 'none', color: '#fff'}} itemStyle={{color: '#60a5fa', fontWeight: 800}} />
                    <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={4} fill="url(#areaGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col">
              <h3 className="text-lg font-black mb-8 uppercase tracking-widest text-gray-400">Distribution</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={computed.pieData} innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                      {computed.pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3 mt-6">
                {computed.pieData.map((d, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i]}} />
                      <span className="text-xs font-black uppercase text-gray-500">{d.name}</span>
                    </div>
                    <span className="text-sm font-black">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Other Tabs */}
      <div className="mt-0">
        {current === "add-product" && <AddProduct />}
        {current === "add-subcategory" && <AddSubcategory />}
        {current === "orders" && <OrdersTab />}
        {current === "reports" && <Reports products={products} orders={orders} />}
        {current === "products-list" && <ProductList />}
        {current === "category-list" && <CategoryList />}

        {current === "products-Review" && <AdminReviewsPage />}
      </div>
    </div>
  );
}