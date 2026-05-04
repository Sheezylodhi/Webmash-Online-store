"use client";
import { useEffect, useState } from "react";
import { Star, MessageSquare, Package, CheckCircle2, AlertCircle } from "lucide-react";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reviews", { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setReviews(data.reviews || []);
      } else {
        setError(data.error || "Failed to load reviews");
      }
    } catch (err) {
      console.error("Fetch Error:", err);
      setError("Connection to server failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleReply = async (reviewId) => {
    if (!replyText[reviewId]) return;
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, reply: replyText[reviewId] }),
      });
      const data = await res.json();
      if (data.success) {
        setReviews((prev) =>
          prev.map((r) =>
            r._id === reviewId ? { ...r, reply: replyText[reviewId] } : r
          )
        );
        setReplyText((prev) => ({ ...prev, [reviewId]: "" }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getProductImage = (product) => {
    if (product && product.variants && Array.isArray(product.variants) && product.variants.length > 0) {
      const firstVariant = product.variants[0];
      if (firstVariant.images && firstVariant.images.length > 0) {
        return firstVariant.images[0];
      }
    }
    return null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 py-10 px-4 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter uppercase">
            Reviews <span className="text-blue-600">Hub</span>
          </h1>
          <p className="text-gray-400 font-medium italic">
            Customer feedback & Response Management
          </p>
        </div>
        <div className="flex gap-4">
          <StatCard
            icon={<Star className="text-amber-400 fill-amber-400" />}
            label="Avg Rating"
            value={
              reviews.length > 0
                ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
                : "0.0"
            }
          />
          <StatCard
            icon={<MessageSquare className="text-blue-500" />}
            label="Total"
            value={reviews.length}
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 p-4 rounded-2xl flex items-center gap-3 text-red-600">
          <AlertCircle size={20} />
          <p className="text-sm font-bold uppercase tracking-tight">{error}</p>
        </div>
      )}

      {/* Reviews Content */}
      <div className="space-y-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 dark:bg-white/5 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-white/10">
            <Package className="mx-auto text-gray-300 mb-4 opacity-50" size={64} />
            <h3 className="text-xl font-black uppercase italic text-gray-400">No Feedback Yet</h3>
            <p className="text-gray-400 text-sm mt-1">Check back later for customer reviews.</p>
          </div>
        ) : (
          reviews.map((r) => (
            <div
              key={r._id}
              className="bg-white dark:bg-[#0A0A0A] rounded-[2.5rem] border border-gray-100 dark:border-white/5 overflow-hidden hover:shadow-2xl transition-all duration-500 border-l-[6px] border-l-blue-600"
            >
              <div className="p-6 md:p-10 flex flex-col lg:flex-row gap-8">
                
                {/* Product Sidebar */}
                <div className="lg:w-1/4 space-y-4">
                  <div className="aspect-square rounded-3xl bg-gray-50 dark:bg-white/5 overflow-hidden border border-gray-100 dark:border-white/10 shadow-inner relative group">
                    {getProductImage(r.productId) ? (
                      <img
                        src={getProductImage(r.productId)}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        alt="product"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-100 dark:bg-gray-800">
                        <Package size={32} className="opacity-20 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-tighter">No Image</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-black text-sm uppercase tracking-tight line-clamp-2">
                      {r.productId?.name || "Product Archive"}
                    </h4>
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="text-[9px] font-bold bg-blue-50 dark:bg-blue-900/20 text-blue-600 px-2.5 py-1 rounded-lg uppercase tracking-widest">
                        {r.productId?.mainCategory || "General"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-blue-500/20">
                        {r.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="font-black text-gray-900 dark:text-white text-lg">
                          {r.name}
                        </p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-1 italic">
                          {new Date(r.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 bg-gray-50 dark:bg-white/5 p-2 rounded-2xl">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200 dark:text-white/5"}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10">
                     <p className="text-gray-600 dark:text-gray-300 font-medium leading-relaxed italic text-lg">
                      "{r.text}"
                    </p>
                  </div>

                  {r.images && r.images.length > 0 && (
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {r.images.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          className="w-24 h-24 rounded-2xl object-cover border-2 border-gray-100 dark:border-white/10 hover:border-blue-500 transition-all cursor-pointer shadow-sm"
                          alt="review"
                        />
                      ))}
                    </div>
                  )}

                  {/* Reply Section */}
                  <div className="pt-6 border-t border-gray-100 dark:border-white/5">
                    {r.reply ? (
                      <div className="bg-blue-50/50 dark:bg-blue-900/10 p-6 rounded-[2rem] border border-blue-100 dark:border-blue-900/30 animate-in slide-in-from-top-2">
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-[4px] mb-2 flex items-center gap-2">
                          <CheckCircle2 size={12} /> Response Sent
                        </p>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 italic">
                          "{r.reply}"
                        </p>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <input
                          value={replyText[r._id] || ""}
                          onChange={(e) => setReplyText({ ...replyText, [r._id]: e.target.value })}
                          placeholder="Type your official response..."
                          className="flex-1 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-inner"
                        />
                        <button
                          onClick={() => handleReply(r._id)}
                          className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-black dark:hover:bg-white dark:hover:text-black transition-all shadow-xl active:scale-95"
                        >
                          Submit
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-white dark:bg-[#0A0A0A] p-4 px-8 rounded-[2rem] border border-gray-100 dark:border-white/5 flex items-center gap-5 shadow-sm hover:border-blue-500/50 transition-all group">
      <div className="p-3 rounded-2xl bg-gray-50 dark:bg-white/5 group-hover:scale-110 transition-transform">{icon}</div>
      <div>
        <p className="text-[9px] font-black uppercase text-gray-400 tracking-[0.2em]">
          {label}
        </p>
        <p className="text-2xl font-black tracking-tighter">{value}</p>
      </div>
    </div>
  );
}