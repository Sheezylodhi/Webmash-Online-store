import { NextResponse } from "next/server";
import { Category } from "@/lib/models/Category";
import {connectDB} from "@/lib/db";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find({})
      .select("mainCategory middleCategory subcategory")
      .lean();

    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}