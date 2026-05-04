"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  PlusCircle, 
  Trash2, 
  Image as ImageIcon, 
  Tag, 
  Layers, 
  DollarSign, 
  Type, 
  Save,
  ArrowLeft,
  Loader2
} from "lucide-react";

export default function EditProduct() {
  const { id } = useParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [main, setMain] = useState("men");
  const [middles, setMiddles] = useState([]);
  const [middleCategory, setMiddleCategory] = useState("");
  const [subs, setSubs] = useState([]);
  const [subcategory, setSubcategory] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    basePrice: "",
    discountPercent: 0,
    variants: [],
  });

  // 1. Fetch Product Data
  useEffect(() => {
    const fetchProduct = async () => {
      const token = localStorage.getItem("adminToken");
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          const p = data.product;
          setForm({
            name: p.name,
            description: p.description,
            basePrice: p.basePrice,
            discountPercent: p.discountPercent,
            variants: p.variants,
          });
          setMain(p.mainCategory);
          setMiddleCategory(p.middleCategory);
          setSubcategory(p.subcategory);
        }
      } catch (err) {
        console.error("Failed to fetch product", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // 2. Category Logic (Cascade Update)
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    fetch("/api/admin/category", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        const filteredMiddle = data
          .filter(c => c.mainCategory === main)
          .map(c => c.middleCategory)
          .filter((v, i, a) => a.indexOf(v) === i);
        
        setMiddles(filteredMiddle);

        const filteredSub = data.filter(
          c => c.mainCategory === main && c.middleCategory === middleCategory
        );
        setSubs(filteredSub);
      })
      .catch(err => console.error(err));
  }, [main, middleCategory]);

  // Helper Functions
  const addVariant = () => {
    setForm({
      ...form,
      variants: [...form.variants, { color: "", images: [], sizes: [] }]
    });
  };

  const removeVariant = (index) => {
    const newVariants = form.variants.filter((_, i) => i !== index);
    setForm({ ...form, variants: newVariants });
  };

  const addSize = (vIndex) => {
    const newVariants = [...form.variants];
    newVariants[vIndex].sizes.push({ size: "", price: "", stock: "" });
    setForm({ ...form, variants: newVariants });
  };

  const addImage = (vIndex, file) => {
    const newVariants = [...form.variants];
    const reader = new FileReader();
    reader.onloadend = () => {
      newVariants[vIndex].images.push(reader.result);
      setForm({ ...form, variants: newVariants });
    };
    reader.readAsDataURL(file);
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  const token = localStorage.getItem("adminToken");

  // Data preparation
  const payload = {
    ...form,
    basePrice: Number(form.basePrice),
    discountPercent: Number(form.discountPercent),
    variants: form.variants.map((v) => ({
      ...v,
      sizes: v.sizes.map((s) => ({
        ...s,
        price: Number(s.price),
        stock: Number(s.stock),
      })),
    })),
    mainCategory: main,
    middleCategory,
    subcategory,
  };

  try {
    // FIX: Yahan 'res' define karna zaroori hai
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (data.success) {
      alert("✅ Product updated successfully!");
      router.push("/admin/dashboard/products");
    } else {
      alert(data.error || "❌ Error updating product");
    }
  } catch (err) {
    console.error("Update Error:", err);
    alert("❌ Network error: Could not update product");
  }
};

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-blue-600" size={40} />
      <p className="font-bold text-gray-500">Fetching product details...</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto pb-20 px-4 pt-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Sticky Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white/80 backdrop-blur-md sticky top-0 z-10 py-4 border-b gap-4">
          <div>
            <button 
              type="button" 
              onClick={() => router.back()}
              className="flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-black uppercase tracking-widest mb-1 transition-all"
            >
              <ArrowLeft size={14} /> Back to Products
            </button>
            <h1 className="text-2xl font-black italic uppercase">Edit <span className="text-blue-600">Product</span></h1>
          </div>
          <button type="submit" className="flex items-center gap-2 bg-blue-600 hover:bg-black text-white font-bold px-8 py-3 rounded-full shadow-lg transition-all active:scale-95">
            <Save size={18} /> Update Product
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
              <div className="flex items-center gap-2 text-blue-600 font-bold mb-2">
                <Type size={20} /> <span>Product Details</span>
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Product Title</label>
                <input 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  placeholder="e.g. Vintage Oversized Tee"
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl p-4 outline-none transition-all font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Description</label>
                <textarea 
                  rows={4}
                  value={form.description} 
                  onChange={e => setForm({...form, description: e.target.value})} 
                  placeholder="Tell the story of this product..."
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl p-4 outline-none transition-all"
                />
              </div>
            </section>

            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 grid grid-cols-2 gap-6">
               <div className="col-span-2 flex items-center gap-2 text-emerald-600 font-bold">
                <DollarSign size={20} /> <span>Pricing Strategy</span>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Base Price ($)</label>
                <input 
                  type="number" 
                  value={form.basePrice} 
                  onChange={e => setForm({...form, basePrice: e.target.value})} 
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl p-4 outline-none font-mono text-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Discount (%)</label>
                <input 
                  type="number" 
                  value={form.discountPercent} 
                  onChange={e => setForm({...form, discountPercent: e.target.value})} 
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl p-4 outline-none font-mono text-lg"
                />
              </div>
            </section>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <section className="bg-black text-white p-8 rounded-[2.5rem] shadow-xl space-y-6">
              <div className="flex items-center gap-2 text-blue-400 font-bold">
                <Layers size={20} /> <span>Categorization</span>
              </div>

              <div className="space-y-4">
                {["Main", "Middle", "Sub"].map((label) => (
                  <div key={label} className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500">{label} Category</label>
                    <select 
                      value={label === "Main" ? main : label === "Middle" ? middleCategory : subcategory}
                      onChange={e => {
                        const val = e.target.value;
                        if(label === "Main") setMain(val);
                        if(label === "Middle") setMiddleCategory(val);
                        if(label === "Sub") setSubcategory(val);
                      }}
                      className="w-full bg-white/10 border border-white/10 rounded-xl p-3 outline-none focus:bg-white/20 transition-all cursor-pointer"
                    >
                      {label === "Main" && ["men", "women", "boys", "girls"].map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
                      {label === "Middle" && middles.map(m => <option key={m} value={m} className="text-black">{m}</option>)}
                      {label === "Sub" && subs.map(s => <option key={s._id} value={s.subcategory} className="text-black">{s.subcategory}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Variants - Modern List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-black italic uppercase flex items-center gap-2">
              <Tag className="text-orange-500" /> Style Variants
            </h2>
            <button 
              type="button" 
              onClick={addVariant} 
              className="bg-orange-500 hover:bg-black text-white text-xs font-black uppercase tracking-tighter px-6 py-3 rounded-full transition-all"
            >
              + New Color Way
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {form.variants.map((v, vIndex) => (
              <div key={vIndex} className="bg-white rounded-[3rem] p-8 border border-gray-100 shadow-sm relative group">
                <button 
                  type="button"
                  onClick={() => removeVariant(vIndex)}
                  className="absolute top-6 right-6 p-2 bg-red-50 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-all"
                >
                  <Trash2 size={18} />
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-gray-400">Color Name</label>
                      <input 
                        value={v.color} 
                        onChange={e => {
                          const newVariants = [...form.variants];
                          newVariants[vIndex].color = e.target.value;
                          setForm({...form, variants: newVariants});
                        }} 
                        className="w-full bg-gray-50 border-b-2 border-gray-200 focus:border-orange-500 p-2 outline-none font-bold"
                        placeholder="e.g. Midnight Blue"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-gray-400">Media Assets</label>
                      <div className="flex flex-wrap gap-3">
                        {v.images.map((img, iIndex) => (
                          <div key={iIndex} className="h-24 w-20 rounded-2xl overflow-hidden border">
                            <img src={img} className="h-full w-full object-cover" />
                          </div>
                        ))}
                        <label className="h-24 w-20 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl cursor-pointer hover:bg-orange-50 hover:border-orange-200 transition-all text-gray-400">
                          <PlusCircle size={20} />
                          <input type="file" hidden accept="image/*" onChange={e => { if (e.target.files[0]) addImage(vIndex, e.target.files[0]); }} />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-[2rem] space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-gray-400">Inventory Matrix</span>
                      <button type="button" onClick={() => addSize(vIndex)} className="text-[10px] font-black text-blue-600 underline uppercase">Add Size</button>
                    </div>
                    {v.sizes.map((s, sIndex) => (
                      <div key={sIndex} className="flex gap-2">
                        <input placeholder="Size" value={s.size} onChange={e => {
                          const newVariants = [...form.variants];
                          newVariants[vIndex].sizes[sIndex].size = e.target.value;
                          setForm({...form, variants: newVariants});
                        }} className="w-20 p-2 rounded-lg border-none bg-white text-sm font-bold" />
                        <input placeholder="Stock" type="number" value={s.stock} onChange={e => {
                          const newVariants = [...form.variants];
                          newVariants[vIndex].sizes[sIndex].stock = e.target.value;
                          setForm({...form, variants: newVariants});
                        }} className="flex-1 p-2 rounded-lg border-none bg-white text-sm" />
                        <input placeholder="Price" type="number" value={s.price} onChange={e => {
                          const newVariants = [...form.variants];
                          newVariants[vIndex].sizes[sIndex].price = e.target.value;
                          setForm({...form, variants: newVariants});
                        }} className="flex-1 p-2 rounded-lg border-none bg-white text-sm font-mono" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}