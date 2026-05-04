"use client";

import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { 
  FileText, Download, TrendingUp, Package, DollarSign, 
  ArrowUpRight, BarChart3, Image as ImageIcon, X, Info
} from "lucide-react";

export default function ReportsPage() {
  const [reportData, setReportData] = useState([]);
  const [overallEarning, setOverallEarning] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null); // For Action Modal

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch("/api/admin/reports");
        const data = await res.json();
        setReportData(data.report || []);
        setOverallEarning(data.overallEarning || 0);
      } catch (err) {
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const downloadProductPDF = (product) => {
    const doc = new jsPDF();
    doc.setFillColor(0, 0, 0); 
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("SKU Performance Report", 14, 25);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Product: ${product.name}`, 14, 50);
    doc.text(`Report Date: ${new Date().toLocaleString()}`, 14, 55);

    doc.autoTable({
      startY: 65,
      head: [["Performance Metric", "Data Analytics"]],
      body: [
        ["Product Name", product.name],
        ["Category", product.category],
        ["Units Sold", product.totalQuantity.toString()],
        ["Unit Base Price", `Rs. ${product.basePrice}`],
        ["Gross Contribution", `Rs. ${product.totalEarning.toLocaleString()}`],
        ["Revenue Share", `${((product.totalEarning / overallEarning) * 100).toFixed(2)}%`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [0, 0, 0] }
    });

    doc.save(`${product.name}_Analytics.pdf`);
  };

  const downloadFullReportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Master Financial Sales Report", 14, 20);
    const tableData = reportData.map((p) => [
      p.name,
      p.totalQuantity,
      `Rs. ${p.totalEarning.toLocaleString()}`,
    ]);
    doc.autoTable({
      startY: 30,
      head: [["Product Name", "Units Sold", "Total Revenue"]],
      body: tableData,
      theme: 'striped'
    });
    doc.save("Master_Sales_Report.pdf");
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center space-x-2 bg-white">
      <div className="w-3 h-3 bg-black rounded-full animate-bounce" />
      <div className="w-3 h-3 bg-black rounded-full animate-bounce [animation-delay:-.3s]" />
      <div className="w-3 h-3 bg-black rounded-full animate-bounce [animation-delay:-.5s]" />
    </div>
  );

  const totalUnits = reportData.reduce((acc, curr) => acc + curr.totalQuantity, 0);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-10 animate-in fade-in duration-700 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-gray-900 uppercase italic">Revenue Portal</h1>
          <p className="text-gray-500 font-bold mt-1 uppercase text-[10px] tracking-[0.3em]">Institutional Sales Data</p>
        </div>
        <button
          onClick={downloadFullReportPDF}
          className="flex items-center gap-3 bg-black text-white px-8 py-4 rounded-full font-black text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-2xl active:scale-95"
        >
          <Download size={18} /> Export Master Ledger
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-50 p-8 rounded-[2rem] border border-zinc-100 flex flex-col justify-between relative overflow-hidden group">
          <div className="bg-black w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-4">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest">Total Revenue</p>
            <h2 className="text-3xl font-black text-zinc-900 mt-1">Rs. {overallEarning.toLocaleString()}</h2>
          </div>
        </div>

        <div className="bg-zinc-50 p-8 rounded-[2rem] border border-zinc-100 flex flex-col justify-between relative group">
          <div className="bg-zinc-200 w-12 h-12 rounded-2xl flex items-center justify-center text-black mb-4">
            <Package size={20} />
          </div>
          <div>
            <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest">Total Movement</p>
            <h2 className="text-3xl font-black text-zinc-900 mt-1">{totalUnits} Units</h2>
          </div>
        </div>

        <div className="bg-black p-8 rounded-[2rem] shadow-2xl flex flex-col justify-between text-white relative overflow-hidden">
          <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest text-nowrap">Alpha Product (Top Seller)</p>
            <h2 className="text-xl font-black mt-1 truncate italic uppercase">{reportData[0]?.name || "None"}</h2>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-zinc-50 flex items-center justify-between">
          <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
            <BarChart3 size={18} className="text-zinc-400" /> Inventory Analytics
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50">
                <th className="px-8 py-5 text-[10px] font-black uppercase text-zinc-400 tracking-widest">Product</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-zinc-400 tracking-widest text-center">Volume</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-zinc-400 tracking-widest">Revenue</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-zinc-400 tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {reportData.map((p) => (
                <tr key={p.productId} className="group hover:bg-zinc-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl overflow-hidden border border-zinc-100 bg-white shrink-0">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-300"><ImageIcon size={18} /></div>
                        )}
                      </div>
                      <div>
                        <p className="font-black text-zinc-900 uppercase text-xs tracking-tight">{p.name}</p>
                        <p className="text-[9px] font-bold text-zinc-400 uppercase">ID: {p.productId.slice(-8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="font-black text-xs bg-zinc-100 px-3 py-1 rounded-md">{p.totalQuantity}</span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-black text-zinc-900 text-xs">Rs. {p.totalEarning.toLocaleString()}</p>
                    <div className="w-20 h-1 bg-zinc-100 rounded-full mt-2 overflow-hidden">
                       <div 
                        className="h-full bg-black rounded-full" 
                        style={{ width: `${Math.min((p.totalEarning / (overallEarning || 1)) * 100, 100)}%` }} 
                       />
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button
                      onClick={() => setSelectedProduct(p)}
                      className="p-3 bg-zinc-900 text-white rounded-xl hover:bg-black transition-all shadow-lg shadow-zinc-200"
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ACTION MODAL (Detailed View) */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] relative z-10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-6 right-6 p-2 bg-zinc-100 rounded-full hover:bg-zinc-200 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col md:flex-row">
                <div className="w-full md:w-1/2 h-64 md:h-auto bg-zinc-100">
                  <img src={selectedProduct.image} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="p-8 md:w-1/2 space-y-6">
                  <div>
                    <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">{selectedProduct.category}</span>
                    <h2 className="text-2xl font-black uppercase italic tracking-tighter mt-1">{selectedProduct.name}</h2>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                      <p className="text-[9px] font-black text-zinc-400 uppercase">Sales Volume</p>
                      <p className="text-xl font-black">{selectedProduct.totalQuantity}</p>
                    </div>
                    <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                      <p className="text-[9px] font-black text-zinc-400 uppercase">Revenue Contribution</p>
                      <p className="text-xl font-black">Rs. {selectedProduct.totalEarning.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2"><Info size={12}/> Analysis</p>
                    <p className="text-xs text-zinc-500 leading-relaxed italic">
                      This product contributes {((selectedProduct.totalEarning / overallEarning) * 100).toFixed(1)}% of the total ecosystem revenue. 
                    </p>
                  </div>

                  <button 
                    onClick={() => downloadProductPDF(selectedProduct)}
                    className="w-full bg-black text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all"
                  >
                    <Download size={16} /> Download Full Dataset
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Framer Motion like presence (Basic implementation)
function AnimatePresence({ children }) {
  return <>{children}</>;
}