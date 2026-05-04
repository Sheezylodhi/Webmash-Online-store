"use client";
import React, { useState, useRef } from "react";
import { Star, Camera, X, Loader2, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdvancedReviewForm({ productId }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const fileInputRef = useRef(null);

  // Handle Image Selection & Preview
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages].slice(0, 5)); // Limit to 5 images
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const submit = async () => {
    if (!name || !text || rating === 0) {
      return alert("Please provide your name, rating, and review.");
    }

    setLoading(true);
    
    // Note: If sending real files, use FormData instead of JSON
    const formData = new FormData();
    formData.append("productId", productId);
    formData.append("name", name);
    formData.append("rating", rating);
    formData.append("text", text);
    images.forEach((img) => formData.append("images", img.file));

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        // Headers removed so browser sets correct multipart/form-data boundary
        body: formData, 
      });

      const data = await res.json();
      if (data.success) {
        // Reset form
        setName("");
        setText("");
        setRating(0);
        setImages([]);
        alert("Review published successfully!");
      } else {
        alert(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-lg mx-auto bg-white border border-gray-100 rounded-3xl p-8 shadow-2xl"
    >
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Share your experience</h3>
        <p className="text-gray-500 text-sm">Your feedback helps others make better choices.</p>
      </div>

      <div className="space-y-5">
        {/* ⭐ Interactive Star Rating */}
        <div className="flex flex-col items-center py-4 bg-gray-50 rounded-2xl">
          <span className="text-sm font-medium text-gray-600 mb-2">How would you rate it?</span>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.button
                key={star}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="focus:outline-none"
              >
                <Star
                  size={36}
                  className={`transition-colors duration-200 ${
                    star <= (hover || rating)
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              </motion.button>
            ))}
          </div>
        </div>

        {/* Name Input */}
        <div>
          <label className="text-sm font-semibold text-gray-700 ml-1">Full Name</label>
          <input
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
          />
        </div>

        {/* Review Textarea */}
        <div>
          <div className="flex justify-between ml-1">
            <label className="text-sm font-semibold text-gray-700">Your Review</label>
            <span className="text-xs text-gray-400">{text.length}/500</span>
          </div>
          <textarea
            placeholder="What did you like or dislike?"
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            className="w-full mt-1 px-4 py-3 h-32 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all resize-none"
          />
        </div>

        {/* Advanced Image Upload */}
        <div>
          <label className="text-sm font-semibold text-gray-700 ml-1">Add Photos</label>
          <div className="mt-2 flex flex-wrap gap-3">
            <AnimatePresence>
              {images.map((img, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative w-20 h-20"
                >
                  <img src={img.url} className="w-full h-full object-cover rounded-xl border shadow-sm" />
                  <button
                    onClick={() => removeImage(idx)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {images.length < 5 && (
              <button
                onClick={() => fileInputRef.current.click()}
                className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-black hover:text-black transition-all"
              >
                <Camera size={24} />
                <span className="text-[10px] mt-1 font-medium">Add Photo</span>
              </button>
            )}
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            multiple
            className="hidden"
          />
        </div>

        {/* Submit Button */}
        <button
          onClick={submit}
          disabled={loading}
          className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
            loading 
            ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
            : "bg-black text-white hover:bg-zinc-800 shadow-lg active:scale-[0.98]"
          }`}
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              Publish Review <Send size={18} />
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}