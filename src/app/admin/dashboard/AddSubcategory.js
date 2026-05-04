"use client";
import { useState } from "react";
import { Layers, GitCommit, FolderPlus, CheckCircle2, Sparkles } from "lucide-react";

export default function AddSubcategory() {
  const [main, setMain] = useState("men");
  const [middle, setMiddle] = useState("");
  const [sub, setSub] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const token = localStorage.getItem("adminToken");
    try {
      const res = await fetch("/api/admin/category", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mainCategory: main,
          middleCategory: middle,
          subcategory: sub,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("✅ Taxonomy updated successfully!");
        setMiddle("");
        setSub("");
      } else {
        alert(data.error || "Error adding category");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <Layers size={22} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">
            Category Architecture
          </h1>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Define your store's taxonomy and navigation structure.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Form Side */}
        <form onSubmit={handle} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            
            {/* Main Category Selection */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-[0.1em] text-blue-600 flex items-center gap-2">
                <Sparkles size={14} /> Level 1: Parent Section
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["men", "women", "boys", "girls"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMain(option)}
                    className={`py-3 px-4 rounded-xl text-sm font-bold capitalize transition-all border ${
                      main === option
                        ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100"
                        : "bg-gray-50 dark:bg-gray-800 border-transparent text-gray-500 hover:border-gray-200"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Middle Category Input */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-[0.1em] text-gray-400 flex items-center gap-2">
                <FolderPlus size={14} /> Level 2: Middle Category
              </label>
              <input
                placeholder="e.g. New Arrivals, Clothing, Footwear"
                value={middle}
                onChange={(e) => setMiddle(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                required
              />
            </div>

            {/* Subcategory Input */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-[0.1em] text-gray-400 flex items-center gap-2">
                <GitCommit size={14} /> Level 3: Final Subcategory
              </label>
              <input
                placeholder="e.g. Oversized T-Shirts, Leather Boots"
                value={sub}
                onChange={(e) => setSub(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                required
              />
            </div>

            <button
              disabled={isSubmitting}
              className="w-full bg-gray-900 dark:bg-white dark:text-black text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? "Syncing..." : <><CheckCircle2 size={18} /> Register Category</>}
            </button>
          </div>
        </form>

        {/* Preview Side (The "Professional" Look) */}
        <div className="relative">
          <div className="sticky top-24">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-2xl shadow-blue-200 dark:shadow-none overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-[-10%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              
              <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
                <Layers size={20} className="text-blue-200" /> Structure Preview
              </h3>

              <div className="space-y-6 relative">
                {/* Visual Tree Logic */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold border border-white/30">1</div>
                  <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/20 min-w-[120px]">
                    <span className="text-[10px] uppercase font-bold block opacity-60">Main</span>
                    <span className="font-bold capitalize">{main}</span>
                  </div>
                </div>

                <div className="ml-5 border-l-2 border-white/20 pl-8 space-y-6">
                  <div className="flex items-center gap-4 relative">
                    <div className="absolute left-[-34px] top-1/2 w-8 h-[2px] bg-white/20"></div>
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold border border-white/30">2</div>
                    <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/20 min-w-[150px]">
                      <span className="text-[10px] uppercase font-bold block opacity-60">Middle</span>
                      <span className={`font-bold ${!middle && "opacity-30 italic"}`}>
                        {middle || "Awaiting input..."}
                      </span>
                    </div>
                  </div>

                  <div className="ml-5 border-l-2 border-white/20 pl-8">
                    <div className="flex items-center gap-4 relative">
                      <div className="absolute left-[-34px] top-1/2 w-8 h-[2px] bg-white/20"></div>
                      <div className="w-10 h-10 rounded-full bg-blue-400 flex items-center justify-center font-bold border border-white/30 shadow-lg">3</div>
                      <div className="bg-white px-4 py-2 rounded-lg shadow-xl text-blue-900 min-w-[150px]">
                        <span className="text-[10px] uppercase font-bold block opacity-40">Subcategory</span>
                        <span className={`font-bold ${!sub && "opacity-30 italic"}`}>
                          {sub || "Naming..."}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 p-4 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-[11px] leading-relaxed opacity-70">
                  Tip: This structure will define how customers filter your products. Use "New Arrivals" in Level 2 for trending sections.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}