// models/Product.js
import mongoose from "mongoose";

const SizeSchema = new mongoose.Schema({
  size: String,
  stock: Number,
  price: Number,
});

const VariantSchema = new mongoose.Schema({
  color: String,
  images: [String],
  sizes: [SizeSchema],
});

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    basePrice: { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },

    mainCategory: { type: String, required: true },
    middleCategory: { type: String, required: true },
    subcategory: { type: String, required: true },

    variants: [VariantSchema],

    // ✅ ADD THESE FIELDS FOR REVIEWS
    averageRating: { type: Number, default: 0 }, // Isse product card pe stars dikhayenge
    totalReviews: { type: Number, default: 0 },  // Isse (12 reviews) likha ayega

  },
  { timestamps: true }
);

export const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);