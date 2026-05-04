"use client";

import AdminGuard from "@/components/AdminGuard";
import Sidebar from "@/components/Sidebar";
import { AdminProvider } from "@/context/AdminContext";

export default function AdminLayout({ children }) {
  return (
    <AdminGuard>
      <AdminProvider>
        <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
          {/* Sidebar Area */}
          <div className="w-72 flex-shrink-0">
            <Sidebar />
          </div>
          
          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </AdminProvider>
    </AdminGuard>
  );
}