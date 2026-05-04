"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { MapPin, Plus, X, Edit2, Trash2, ArrowLeft, Phone, Globe, City } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AddressPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    country: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated") fetchAddresses();
  }, [status]);

  const fetchAddresses = async () => {
    try {
      const res = await fetch("/api/address/my");
      const data = await res.json();
      setAddresses(data.addresses || []);
    } catch (err) {
      console.error("Failed to fetch addresses");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const saveAddress = async () => {
    setLoading(true);
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `/api/address/${editingId}` : "/api/address/save";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setForm({ fullName: "", phone: "", address: "", city: "", country: "" });
    setEditingId(null);
    setShowForm(false);
    setLoading(false);
    fetchAddresses();
  };

  const editAddress = (addr) => {
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      country: addr.country,
    });
    setEditingId(addr._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteAddress = async (id) => {
    if(!confirm("Are you sure you want to delete this address?")) return;
    await fetch(`/api/address/delete/${id}`, { method: "DELETE" });
    fetchAddresses();
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-black selection:bg-black selection:text-white">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 pt-32 pb-24">
        {/* Navigation */}
        <button
          onClick={() => router.push("/profile")}
          className="group flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-400 hover:text-black transition-colors mb-12"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          Back to Account
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 border-b border-gray-100 pb-10">
          <div>
            <h1 className="text-4xl font-light tracking-tight italic">My Addresses</h1>
            <p className="text-gray-400 text-sm mt-2 font-light">Manage your shipping and billing locations</p>
          </div>
          
          <button
            onClick={() => {
              setShowForm(!showForm);
              if(showForm) setEditingId(null);
            }}
            className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full text-[10px] uppercase tracking-widest font-bold hover:bg-neutral-800 transition-all shadow-lg shadow-black/10"
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            {showForm ? "Cancel" : "Add New Location"}
          </button>
        </div>

        {/* Animated Form Section */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-16"
            >
              <div className="bg-white border border-gray-100 p-8 md:p-12 rounded-3xl shadow-sm">
                <h3 className="text-lg font-medium mb-8 flex items-center gap-2">
                  <MapPin size={18} /> {editingId ? "Update Address" : "New Address Detail"}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  {[
                    { id: "fullName", label: "Full Name", icon: null },
                    { id: "phone", label: "Phone Number", icon: null },
                    { id: "address", label: "Street Address", icon: null, colSpan: true },
                    { id: "city", label: "City", icon: null },
                    { id: "country", label: "Country", icon: null },
                  ].map((field) => (
                    <div key={field.id} className={field.colSpan ? "md:col-span-2" : ""}>
                      <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-2">
                        {field.label}
                      </label>
                      <input
                        name={field.id}
                        value={form[field.id]}
                        onChange={handleChange}
                        className="w-full py-3 bg-transparent border-b border-gray-200 focus:border-black outline-none transition-colors text-sm font-medium"
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-12 flex justify-end">
                  <button
                    disabled={loading}
                    onClick={saveAddress}
                    className="px-12 py-4 bg-black text-white text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-neutral-800 transition-all disabled:bg-gray-400"
                  >
                    {loading ? "Processing..." : editingId ? "Update Location" : "Save Location"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Address Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.length > 0 ? (
            addresses.map((addr, i) => (
              <motion.div
                key={addr._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group bg-white border border-gray-100 p-8 rounded-3xl shadow-sm hover:shadow-xl hover:shadow-black/5 transition-all duration-500 relative"
              >
                <div className="absolute top-8 right-8 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => editAddress(addr)}
                    className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-black transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => deleteAddress(addr._id)}
                    className="p-2 hover:bg-red-50 rounded-full text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-300 mb-2">Recipient</p>
                    <p className="text-lg font-medium">{addr.fullName}</p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-300 mb-2">Location</p>
                    <div className="text-sm text-gray-600 leading-relaxed">
                      {addr.address}<br />
                      <span className="flex items-center gap-1 mt-1 text-black font-medium">
                         {addr.city}, {addr.country}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center gap-2 text-sm text-gray-400">
                    <Phone size={14} strokeWidth={1.5} />
                    <span>{addr.phone}</span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="md:col-span-2 py-20 text-center border-2 border-dashed border-gray-100 rounded-3xl">
              <p className="text-gray-400 font-light">No saved addresses found.</p>
              <button 
                onClick={() => setShowForm(true)}
                className="mt-4 text-xs font-bold uppercase underline underline-offset-8 decoration-gray-200 hover:decoration-black transition-all"
              >
                Add your first one
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}