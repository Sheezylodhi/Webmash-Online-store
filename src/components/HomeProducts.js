"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const categories = ["men", "women", "boys", "girls"];

// Custom colors for each category section to make it pop
const themeColors = {
  men: "bg-white",
  women: "bg-[#f9f9f9]",
  boys: "bg-white",
  girls: "bg-[#f4f4f4]"
};

export default function HomeProducts({ products }) {
  const router = useRouter();

  const categorizedProducts = categories.reduce((acc, mainCat) => {
    acc[mainCat] = products
      .filter((p) => p.mainCategory?.toLowerCase() === mainCat)
      .slice(0, 10);
    return acc;
  }, {});

  const scrollSlider = (id, dir) => {
    document.getElementById(id)?.scrollBy({
      left: dir === "left" ? -500 : 500,
      behavior: "smooth",
    });
  };

  return (
    <div className="w-full">
      {categories.map((cat, index) => (
        <section key={cat} className={`py-24 border-b border-gray-100 ${themeColors[cat]}`}>
          <div className="container mx-auto">
            
            {/* HEADER LOGIC - ALIGNED BASED ON INDEX */}
            <div className={`px-6 md:px-12 flex flex-col md:flex-row justify-between items-baseline mb-12 ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
              <div className={index % 2 !== 0 ? 'text-right' : 'text-left'}>
                <span className="text-[10px] tracking-[0.5em] text-gray-400 font-bold uppercase italic">Season 2026</span>
                <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mt-2">{cat}</h2>
              </div>
              <button 
                onClick={() => router.push(`/${cat}`)}
                className="group flex items-center gap-3 text-[11px] font-black tracking-widest border-b-2 border-black pb-2 mt-6 md:mt-0"
              >
                VIEW FULL COLLECTION <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
              </button>
            </div>

            {/* SLIDER CONTAINER */}
            <div className="relative group/slider px-4 md:px-10">
              {/* BUTTONS */}
              <button onClick={() => scrollSlider(`slider-${cat}`, "left")} className="absolute left-12 top-1/2 -translate-y-1/2 z-30 bg-white p-4 shadow-2xl opacity-0 group-hover/slider:opacity-100 transition-all hidden md:block hover:bg-black hover:text-white">
                <ChevronLeft size={24} />
              </button>
              <button onClick={() => scrollSlider(`slider-${cat}`, "right")} className="absolute right-12 top-1/2 -translate-y-1/2 z-30 bg-white p-4 shadow-2xl opacity-0 group-hover/slider:opacity-100 transition-all hidden md:block hover:bg-black hover:text-white">
                <ChevronRight size={24} />
              </button>

              {/* PRODUCT CARDS */}
              <div id={`slider-${cat}`} className="flex gap-4 overflow-x-auto scroll-smooth hide-scrollbar pb-12 snap-x snap-mandatory">
                {categorizedProducts[cat]?.map((p) => {
                  const variant = p.variants?.[0];
                  const imgSrc = variant?.images?.[0] || "/placeholder.jpg";
                  const secondImg = variant?.images?.[1] || imgSrc;
                  const price = variant?.sizes?.[0]?.price || p.basePrice;

                  return (
                    <div 
                      key={p._id} 
                      className="min-w-[300px] md:min-w-[400px] snap-start group cursor-pointer"
                      onClick={() => router.push(`/${p.mainCategory}/${p.middleCategory}/${p.subcategory}`)}
                    >
                      {/* IMAGE */}
                      <div className="relative h-[500px] overflow-hidden bg-gray-200">
                        <Image src={imgSrc} alt={p.name} fill className="object-cover transition-transform duration-1000 group-hover:scale-110 group-hover:opacity-0" />
                        <Image src={secondImg} alt={p.name} fill className="object-cover transition-transform duration-1000 scale-105 opacity-0 group-hover:opacity-100" />
                        
                        {/* SIZE OVERLAY */}
                        <div className="absolute top-4 left-4 flex flex-col gap-1">
                           {variant?.sizes?.map(s => (
                             <span key={s.size} className="bg-white/90 text-[9px] font-bold w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x--4 group-hover:translate-x-0">{s.size}</span>
                           ))}
                        </div>

                        <div className="absolute bottom-0 w-full py-5 bg-black text-white text-center text-[10px] font-bold tracking-[0.3em] translate-y-full group-hover:translate-y-0 transition-transform duration-500 uppercase">
                          Quick Shop +
                        </div>
                      </div>

                      {/* TEXT */}
                      <div className="mt-6 space-y-2">
                         <div className="flex justify-between items-start">
                            <h3 className="text-sm font-bold uppercase tracking-tight text-gray-900 truncate w-[70%]">{p.name}</h3>
                            <span className="text-sm font-black italic">Rs. {price}</span>
                         </div>
                         <p className="text-[11px] text-gray-400 font-medium tracking-widest uppercase">{p.middleCategory} / {p.subcategory}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}