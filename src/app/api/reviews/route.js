import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Review } from "@/lib/models/Review";
import { Product } from "@/lib/models/Product"; 
import mongoose from "mongoose"; // <--- Yeh missing tha

export async function GET(req) {
  try {
    await connectDB();
    
    // Model registeration check
    const ProductModel = mongoose.models.Product || mongoose.model("Product", Product.schema);

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    let reviews;
    if (productId) {
      // Single product reviews
      reviews = await Review.find({ productId }).sort({ createdAt: -1 });
    } else {
      // ADMIN: Full Population
      reviews = await Review.find()
        .populate({
          path: "productId",
          select: "name variants mainCategory subcategory middleCategory" 
        })
        .lean()
        .sort({ createdAt: -1 });
    }

    // Agar reviews null hain toh empty array bhejein
    return NextResponse.json({ success: true, reviews: reviews || [] });
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST Method for Replies (Assuming you need this for the reply button to work)
export async function POST(req) {
  try {
    await connectDB();
    const { reviewId, reply } = await req.json();
    
    const updatedReview = await Review.findByIdAndUpdate(
      reviewId,
      { reply: reply },
      { new: true }
    );

    if (!updatedReview) {
      return NextResponse.json({ success: false, error: "Review not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, review: updatedReview });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}