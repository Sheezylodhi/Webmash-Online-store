"use client";
import { useState } from "react";
import { Star, Send, Loader2, CheckCircle2, Camera, X, MessageSquare } from "lucide-react";

export default function ReviewForm({ productId, orderId, userName }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState(userName || "");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 4) return alert("Max 4 photos allowed!");

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) return alert("File too large! (Max 5MB)");
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (rating === 0) return alert("Please select a rating!");
    setLoading(true);

    try {
      const res = await fetch("/api/reviews/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          productId, 
          orderId, 
          rating, 
          text: comment,
          name: name || "Verified Buyer",
          images
        }),
      });
      if (res.ok) setSuccess(true);
    } catch (err) {
      alert("Submission failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="text-center p-12 bg-white dark:bg-[#0A0A0A] rounded-[3.5rem] border-2 border-emerald-500/20 shadow-2xl animate-in zoom-in duration-500">
      <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/40">
        <CheckCircle2 className="text-white" size={48} />
      </div>
      <h3 className="text-4xl font-black tracking-tighter italic uppercase">Legendary!</h3>
      <p className="text-gray-500 text-sm mt-4 font-medium max-w-[280px] mx-auto leading-relaxed">
        Your feedback helps the community grow. We appreciate your time!
      </p>
      <button 
        onClick={() => window.location.href = '/'}
        className="mt-8 text-[10px] font-black uppercase tracking-widest bg-black dark:bg-white text-white dark:text-black px-8 py-4 rounded-2xl"
      >
        Return to Home
      </button>
    </div>
  );

  return (
    <form onSubmit={submitReview} className="bg-white dark:bg-[#0A0A0A] p-8 md:p-12 rounded-[3.5rem] border border-gray-100 dark:border-white/5 shadow-2xl space-y-12">
      
      {/* Rating System */}
      <div className="text-center space-y-6">
        <label className="text-[10px] font-black uppercase tracking-[5px] text-blue-600">Overall Rating</label>
        <div className="flex justify-center gap-3">
          {[1, 2, 3, 4, 5].map((s) => (
            <button 
              key={s} 
              type="button" 
              onClick={() => setRating(s)} 
              onMouseEnter={() => setHover(s)} 
              onMouseLeave={() => setHover(0)} 
              className="transition-all transform active:scale-75 hover:scale-125"
            >
              <Star 
                size={48} 
                className={`${s <= (hover || rating) ? "fill-amber-400 text-amber-400" : "text-gray-100 dark:text-white/5"} transition-colors duration-300`} 
              />
            </button>
          ))}
        </div>
        <p className="text-[10px] font-bold text-gray-400 uppercase italic">
          {rating === 5 ? "Exceptional!" : rating === 4 ? "Great" : rating === 3 ? "Average" : rating > 0 ? "Poor" : "Tap to rate"}
        </p>
      </div>

      <div className="space-y-8">
        {/* Name Field */}
        <div className="relative">
          <input 
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Display Name (e.g. Ali A.)"
            className="w-full bg-gray-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-600 rounded-3xl px-8 py-5 text-sm font-bold outline-none transition-all placeholder:text-gray-400 shadow-inner"
          />
        </div>

        {/* Comment Field */}
        <div className="relative">
          <textarea
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your experience here... How was the quality?"
            className="w-full min-h-[160px] bg-gray-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-600 rounded-[2.5rem] p-8 text-sm font-medium outline-none resize-none transition-all shadow-inner"
          />
          <MessageSquare className="absolute bottom-6 right-8 text-gray-200 dark:text-white/10" size={24} />
        </div>
      </div>

      {/* Image Gallery Upload */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-2">
          <label className="text-[10px] font-black uppercase tracking-[3px] text-gray-400 italic">Visual Feedback (Max 4)</label>
          <span className="text-[10px] font-bold text-gray-300">{images.length}/4</span>
        </div>
        
        <div className="flex flex-wrap gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-24 h-24 rounded-3xl overflow-hidden group border-2 border-gray-100 dark:border-white/10 shadow-lg">
              <img src={img} className="w-full h-full object-cover" alt="upload-preview" />
              <button 
                type="button"
                onClick={() => removeImage(idx)} 
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-sm"
              >
                <X className="text-white" size={24} />
              </button>
            </div>
          ))}
          
          {images.length < 4 && (
            <label className="w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-3xl border-2 border-dashed border-gray-200 dark:border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-blue-600 hover:bg-blue-50/10 transition-all text-gray-400 group">
              <Camera size={28} className="group-hover:scale-110 transition-transform group-hover:text-blue-600" />
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        disabled={loading || rating === 0}
        className="w-full bg-black dark:bg-white text-white dark:text-black py-7 rounded-[2rem] font-black text-sm uppercase tracking-[6px] flex items-center justify-center gap-4 hover:bg-blue-600 hover:text-white transition-all disabled:opacity-30 shadow-2xl active:scale-95"
      >
        {loading ? (
          <Loader2 className="animate-spin" />
        ) : (
          <>Publish Feedback <Send size={18} /></>
        )}
      </button>
    </form>
  );
}