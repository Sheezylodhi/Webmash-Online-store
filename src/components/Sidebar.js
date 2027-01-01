"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/context/AdminContext"; // Hook import kiya
import {
  Home, PlusCircle, Layers, ShoppingCart, 
  Package, Clock, Star, ChevronRight, LogOut, UserCircle
} from "lucide-react";

const menuItems = [
  { key: "dashboard", label: "Overview", icon: Home },
  { key: "add-product", label: "Add Product", icon: PlusCircle },
  { key: "add-subcategory", label: "Add Subcategory", icon: Layers },
  { key: "orders", label: "Orders", icon: ShoppingCart },
  { key: "products-list", label: "Products List", icon: Package },
  { key: "category-list", label: "Category List", icon: Package },
  { key: "products-Review", label: "Reviews", icon: Star },
  { key: "reports", label: "Reports", icon: Clock },
];

export default function Sidebar({ closeSidebar }) {
  const router = useRouter();
  const { current, setCurrent } = useAdmin(); // Context se state li

  const handleLogout = () => {
    localStorage.removeItem("adminToken"); 
    router.push("/admin/login"); 
    router.refresh();
  };

  return (
    <aside className="flex flex-col h-full bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-black dark:bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-gray-200 dark:shadow-none">
            <span className="text-white font-black text-xl">A</span>
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-gray-900 dark:text-white leading-tight">Nexus</h2>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Admin Suite</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = current === item.key;

          return (
            <button
              key={item.key}
              onClick={() => {
                setCurrent(item.key);
                closeSidebar?.();
              }}
              className={`w-full flex items-center justify-between group px-4 py-3 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "bg-gray-900 text-white shadow-xl shadow-gray-200 dark:shadow-none dark:bg-blue-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-gray-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className="font-bold text-sm tracking-tight">{item.label}</span>
              </div>
              {isActive && <ChevronRight size={14} className="animate-pulse" />}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-gray-100 dark:border-gray-800 space-y-2">
        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div className="h-9 w-9 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
            <UserCircle size={20} />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-black text-gray-900 dark:text-white truncate">Main Admin</p>
            <p className="text-[10px] text-gray-500 font-medium truncate">superadmin@nexus.com</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-2xl transition-all duration-300 group"
        >
          <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}