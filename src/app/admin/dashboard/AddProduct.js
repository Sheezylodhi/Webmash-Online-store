"use client";
import { useState, useEffect } from "react";
import { 
  PlusCircle, 
  Trash2, 
  Image as ImageIcon, 
  Tag, 
  Layers, 
  DollarSign, 
  Type, 
  Smartphone 
} from "lucide-react";

export default function AddProduct() {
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

  // Logic unchanged - Category Fetching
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
        setMiddleCategory(filteredMiddle.length ? filteredMiddle[0] : "");

        const filteredSub = data.filter(c => c.mainCategory === main && c.middleCategory === filteredMiddle[0]);
        setSubs(filteredSub);
        setSubcategory(filteredSub.length ? filteredSub[0].subcategory : "");
      })
      .catch(err => console.error(err));
  }, [main]);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    fetch("/api/admin/category", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        const filteredSub = data.filter(c => c.mainCategory === main && c.middleCategory === middleCategory);
        setSubs(filteredSub);
        setSubcategory(filteredSub.length ? filteredSub[0].subcategory : "");
      })
      .catch(err => console.error(err));
  }, [middleCategory]);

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

    const payload = {
      ...form,
      basePrice: Number(form.basePrice),
      discountPercent: Number(form.discountPercent),
      variants: form.variants.map(v => ({
        ...v,
        sizes: v.sizes.map(s => ({
          ...s,
          price: Number(s.price),
          stock: Number(s.stock)
        }))
      })),
      mainCategory: main,
      middleCategory,
      subcategory,
    };

    const res = await fetch("/api/admin/product", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      alert("✅ Product saved successfully!");
      setForm({ name: "", description: "", basePrice: "", discountPercent: 0, variants: [] });
    } else alert(data.error || "❌ Error saving product");
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-500">
        
        {/* Header Section */}
        <div className="flex justify-between items-end border-b pb-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight">Add New Product</h1>
            <p className="text-gray-500">Create a new entry in your global inventory</p>
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-2xl shadow-lg shadow-blue-200 transition-all active:scale-95">
            Publish Product
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: General Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-blue-600 font-bold mb-2">
                <Type size={20} /> <span>Basic Information</span>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Product Name</label>
                <input 
                  placeholder="e.g. Premium Cotton Oversized Tee" 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Description</label>
                <textarea 
                  placeholder="Write something about the materials, fit, and style..." 
                  rows={4}
                  value={form.description} 
                  onChange={e => setForm({...form, description: e.target.value})} 
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Pricing Section */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-600 font-bold mb-6">
                <DollarSign size={20} /> <span>Pricing & Discounts</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Base Price ($)</label>
                  <input 
                    type="number" 
                    value={form.basePrice} 
                    onChange={e => setForm({...form, basePrice: e.target.value})} 
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Discount (%)</label>
                  <input 
                    type="number" 
                    value={form.discountPercent} 
                    onChange={e => setForm({...form, discountPercent: e.target.value})} 
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Categories */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <div className="flex items-center gap-2 text-purple-600 font-bold">
                <Layers size={20} /> <span>Organization</span>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Main Category</label>
                  <select value={main} onChange={e => setMain(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-purple-500 cursor-pointer">
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="boys">Boys</option>
                    <option value="girls">Girls</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Middle Category</label>
                  <select value={middleCategory} onChange={e => setMiddleCategory(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-purple-500 cursor-pointer">
                    {middles.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Subcategory</label>
                  <select value={subcategory} onChange={e => setSubcategory(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-purple-500 cursor-pointer">
                    {subs.map(s => <option key={s._id} value={s.subcategory}>{s.subcategory}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Variants Section - High Contrast */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-orange-600 font-bold">
              <Tag size={20} /> <span>Product Variants (Colors & Sizes)</span>
            </div>
            <button 
              type="button" 
              onClick={addVariant} 
              className="flex items-center gap-2 bg-orange-50 text-orange-600 font-bold px-4 py-2 rounded-xl border border-orange-100 hover:bg-orange-600 hover:text-white transition-all"
            >
              <PlusCircle size={18} /> Add New Variant
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {form.variants.map((v, vIndex) => (
              <div key={vIndex} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2.5rem] p-8 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-2 h-full bg-orange-500"></div>
                
                <button 
                  type="button"
                  onClick={() => removeVariant(vIndex)}
                  className="absolute top-6 right-6 p-2 text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Color & Images */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-gray-400">Variant Color</label>
                      <input 
                        placeholder="e.g. Midnight Blue" 
                        value={v.color} 
                        onChange={e => {
                          const newVariants = [...form.variants];
                          newVariants[vIndex].color = e.target.value;
                          setForm({...form, variants: newVariants});
                        }} 
                        className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs font-bold uppercase text-gray-400">Gallery</label>
                      <div className="flex flex-wrap gap-3">
                        {v.images.map((img, iIndex) => (
                          <div key={iIndex} className="relative group/img">
                             <img src={img} className="h-28 w-24 object-cover rounded-2xl border shadow-sm"/>
                          </div>
                        ))}
                        <label className="h-28 w-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl cursor-pointer hover:bg-gray-50 transition-all text-gray-400 hover:text-orange-500 hover:border-orange-200">
                          <ImageIcon size={24} />
                          <span className="text-[10px] font-bold mt-1 uppercase">Upload</span>
                          <input 
                            type="file" 
                            hidden 
                            accept="image/*" 
                            onChange={e => { if (e.target.files[0]) addImage(vIndex, e.target.files[0]); }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Sizes Management */}
                  <div className="space-y-4 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl">
                    <div className="flex justify-between items-center mb-2">
                       <label className="text-xs font-bold uppercase text-gray-400">Size Breakdown</label>
                       <button type="button" onClick={() => addSize(vIndex)} className="text-xs font-bold text-orange-600">+ Add Size</button>
                    </div>
                    
                    <div className="space-y-3">
                      {v.sizes.map((s, sIndex) => (
                        <div key={sIndex} className="grid grid-cols-3 gap-2 animate-in zoom-in-95 duration-200">
                          <input 
                            placeholder="Size" 
                            value={s.size} 
                            onChange={e => {
                              const newVariants = [...form.variants];
                              newVariants[vIndex].sizes[sIndex].size = e.target.value;
                              setForm({...form, variants: newVariants});
                            }} 
                            className="bg-white dark:bg-gray-900 border-none rounded-lg p-2 text-sm focus:ring-1 focus:ring-orange-500"
                          />
                          <input 
                            placeholder="Stock" 
                            type="number" 
                            value={s.stock} 
                            onChange={e => {
                              const newVariants = [...form.variants];
                              newVariants[vIndex].sizes[sIndex].stock = e.target.value;
                              setForm({...form, variants: newVariants});
                            }} 
                            className="bg-white dark:bg-gray-900 border-none rounded-lg p-2 text-sm focus:ring-1 focus:ring-orange-500"
                          />
                          <input 
                            placeholder="Price" 
                            type="number" 
                            value={s.price} 
                            onChange={e => {
                              const newVariants = [...form.variants];
                              newVariants[vIndex].sizes[sIndex].price = e.target.value;
                              setForm({...form, variants: newVariants});
                            }} 
                            className="bg-white dark:bg-gray-900 border-none rounded-lg p-2 text-sm focus:ring-1 focus:ring-orange-500"
                          />
                        </div>
                      ))}
                    </div>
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