"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Edit3, Trash2, Plus, Search, Box, Tag, MoreVertical, Filter,
  Image as ImageIcon, ArrowUpRight, ChevronRight, Eye, Star, 
  TrendingUp, ShoppingCart, X, AlertCircle
} from "lucide-react";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null); // Modal state
  const router = useRouter();

  useEffect(() => { fetchProducts(); }, []);

  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  }

  async function handleDelete(id) {
    if (!confirm("Are you sure? This will delete the product forever.")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) setProducts(products.filter((p) => p._id !== id));
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20 p-4 lg:p-8 bg-[#fafafa] dark:bg-black min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white">Inventory Master</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-gray-500 font-medium flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
              <Box size={14} className="text-blue-500" /> {products.length} Products
            </p>
            <p className="text-gray-500 font-medium flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
              <TrendingUp size={14} className="text-emerald-500" /> High Demand: {products.filter(p => p.totalOrders > 10).length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, category or ID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 pr-6 py-4 bg-white dark:bg-gray-900 border-0 rounded-[20px] w-full md:w-96 focus:ring-2 focus:ring-black shadow-xl shadow-black/5 outline-none text-sm font-medium"
            />
          </div>
          <button 
            onClick={() => router.push('/admin/add-product')}
            className="bg-black text-white px-6 py-4 rounded-[20px] font-bold hover:scale-105 transition-all shadow-2xl flex items-center gap-2"
          >
            <Plus size={20} /> Add Product
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-gray-900 rounded-[40px] border border-gray-100 dark:border-gray-800 shadow-2xl shadow-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-50">
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-widest text-gray-400">Product Info</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-widest text-gray-400">Inventory Status</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-widest text-gray-400">Sales Data</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-widest text-gray-400">Rating</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((p) => (
                <tr key={p._id} className="group hover:bg-gray-50/80 transition-all duration-300">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-5">
                      <div className="relative h-16 w-16 rounded-[22px] bg-gray-100 overflow-hidden border border-gray-100 shadow-inner group-hover:rotate-3 transition-transform">
                        <img src={p.variants?.[0]?.images?.[0] || "/placeholder.png"} className="h-full w-full object-cover" />
                        {p.totalOrders > 20 && (
                          <div className="absolute top-0 right-0 bg-orange-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-bl-lg">HOT</div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">{p.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">PKR {p.basePrice.toLocaleString()}</span>
                          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                          <span className="text-[10px] font-bold text-blue-500 uppercase">{p.subcategory}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="w-32">
                      <div className="flex justify-between items-end mb-1.5">
                        <span className={`text-[10px] font-black uppercase ${p.totalStock < 10 ? 'text-red-500' : 'text-emerald-500'}`}>
                          {p.totalStock < 10 ? 'Low Stock' : 'Healthy'}
                        </span>
                        <span className="text-xs font-bold text-gray-900">{p.totalStock} left</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${p.totalStock < 10 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${Math.min(p.totalStock, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
                        <ShoppingCart size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-900">{p.totalOrders} Orders</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Life-time Sales</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="flex items-center gap-1.5">
                      <Star size={14} className="fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-black text-gray-900">{p.averageRating || "0.0"}</span>
                      <span className="text-[10px] font-bold text-gray-400">({p.totalReviews})</span>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setSelectedProduct(p)}
                        className="p-3 bg-white border border-gray-100 text-gray-400 hover:text-black hover:border-black rounded-2xl transition-all shadow-sm"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => router.push(`/admin/dashboard/products/edit/${p._id}`)}
                        className="p-3 bg-white border border-gray-100 text-gray-400 hover:text-blue-600 hover:border-blue-100 rounded-2xl transition-all shadow-sm"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p._id)}
                        className="p-3 bg-white border border-gray-100 text-gray-300 hover:text-red-500 hover:border-red-100 rounded-2xl transition-all shadow-sm"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- PREMIUM DETAIL MODAL --- */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-[40px] shadow-[0_0_100px_rgba(0,0,0,0.2)] overflow-hidden relative flex flex-col md:flex-row">
            
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute top-6 right-6 z-10 p-2 bg-gray-100 hover:bg-black hover:text-white rounded-full transition-all"
            >
              <X size={20} />
            </button>

            {/* Left: Product Images & Basic Info */}
            <div className="md:w-1/2 p-8 bg-gray-50 border-r border-gray-100">
              <div className="aspect-square rounded-[30px] overflow-hidden shadow-2xl mb-6">
                <img src={selectedProduct.variants[0].images[0]} className="w-full h-full object-cover" />
              </div>
              <div className="flex gap-4 mb-6">
                <div className="bg-white p-4 rounded-2xl border border-gray-100 flex-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase">Base Price</p>
                  <p className="text-xl font-black text-black">PKR {selectedProduct.basePrice}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-100 flex-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase">Discount</p>
                  <p className="text-xl font-black text-emerald-500">{selectedProduct.discountPercent}% OFF</p>
                </div>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Category Path</p>
                <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                  <span>{selectedProduct.mainCategory}</span>
                  <ChevronRight size={14} className="text-gray-300" />
                  <span>{selectedProduct.middleCategory}</span>
                  <ChevronRight size={14} className="text-gray-300" />
                  <span className="text-blue-500">{selectedProduct.subcategory}</span>
                </div>
              </div>
            </div>

            {/* Right: Detailed Stats */}
            <div className="md:w-1/2 p-10 overflow-y-auto">
              <h2 className="text-3xl font-black text-gray-900 mb-2">{selectedProduct.name}</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-8">{selectedProduct.description}</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-5 bg-blue-50 rounded-3xl border border-blue-100">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <ShoppingCart size={18} />
                    <span className="text-[10px] font-black uppercase">Sales</span>
                  </div>
                  <p className="text-2xl font-black text-blue-900">{selectedProduct.totalOrders}</p>
                  <p className="text-[10px] font-bold text-blue-400">Total Items Sold</p>
                </div>
                <div className="p-5 bg-yellow-50 rounded-3xl border border-yellow-100">
                  <div className="flex items-center gap-2 text-yellow-600 mb-2">
                    <Star size={18} />
                    <span className="text-[10px] font-black uppercase">Feedback</span>
                  </div>
                  <p className="text-2xl font-black text-yellow-900">{selectedProduct.totalReviews}</p>
                  <p className="text-[10px] font-bold text-yellow-400">Customer Reviews</p>
                </div>
              </div>

              <h4 className="font-black text-gray-900 uppercase text-xs mb-4 flex items-center gap-2">
                <Filter size={14} /> Variant Inventory
              </h4>
              <div className="space-y-3">
                {selectedProduct.variants.map((variant, i) => (
                  <div key={i} className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: variant.color }}></div>
                      <span className="font-bold text-sm capitalize text-gray-900">{variant.color}</span>
                    </div>
                    <div className="flex gap-2">
                      {variant.sizes.map((s, si) => (
                        <span key={si} className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-[10px] font-black">
                          {s.size}: {s.stock}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {selectedProduct.totalOrders > 15 && (
                <div className="mt-8 p-6 bg-emerald-50 rounded-[30px] border border-emerald-100 flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <p className="font-black text-emerald-900 text-lg">Best Seller Product!</p>
                    <p className="text-xs text-emerald-600 font-medium italic">This item is in the top 5% of your inventory performance.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}