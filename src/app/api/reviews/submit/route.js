import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Review } from "@/lib/models/Review";
import { Product } from "@/lib/models/Product";

export async function POST(req) {
  try {
    await connectDB();
    const { productId, rating, text, name, images, orderId } = await req.json();

    // 1. Review Create
    // Note: Agar aap Cloudinary use kar rahe hain, toh images ko yahan map karke cloudinary.uploader.upload() karein
    const newReview = await Review.create({
      productId,
      orderId,
      name: name || "Anonymous Buyer",
      rating: Number(rating),
      text,
      images, // Base64 array saved to DB (Make sure your MongoDB field size is allowed)
    });

    // 2. Product Rating Analytics Update
    const allReviews = await Review.find({ productId });
    const count = allReviews.length;
    const avg = allReviews.reduce((sum, r) => r.rating + sum, 0) / count;

    // Fast update for Product Schema
    await Product.findByIdAndUpdate(productId, {
      averageRating: avg.toFixed(1),
      totalReviews: count
    });

    return NextResponse.json({ success: true, message: "Review Published" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}