import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";

export async function GET(req, { params }) {
  try {
    await connectDB();

    // Next.js 14/15 mein params ko await karna zaroori hai
    const { id } = await params; 

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    // Finding order by ID
    const order = await Order.findById(id);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Success response
    return NextResponse.json({ order });
    
  } catch (err) {
    console.error("FETCH ORDER ERROR:", err);
    return NextResponse.json(
      { error: "Failed to load order: " + err.message }, 
      { status: 500 }
    );
  }
}