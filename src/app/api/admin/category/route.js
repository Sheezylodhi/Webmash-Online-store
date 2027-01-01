import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Category } from "@/lib/models/Category";
import jwt from "jsonwebtoken";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find()
      .sort({
        mainCategory: 1,
        middleCategory: 1,
        subcategory: 1,
      })
      .lean();

    return NextResponse.json(categories);

  } catch (error) {
    console.error("GET CATEGORY ERROR:", error);

    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const auth = req.headers.get("authorization");

    if (!auth?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = auth.split(" ")[1];

    try {
      jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await req.json();

    const mainCategory = body.mainCategory?.trim().toLowerCase();
    const middleCategory = body.middleCategory?.trim();
    const subcategory = body.subcategory?.trim();

    if (!mainCategory || !middleCategory || !subcategory) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (!["men", "women", "boys", "girls"].includes(mainCategory)) {
      return NextResponse.json(
        { error: "Invalid main category" },
        { status: 400 }
      );
    }

    const exists = await Category.findOne({
      mainCategory,
      middleCategory,
      subcategory,
    }).collation({ locale: "en", strength: 2 });

    if (exists) {
      return NextResponse.json(
        { error: "This category already exists" },
        { status: 409 }
      );
    }

    const category = await Category.create({
      mainCategory,
      middleCategory,
      subcategory,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully",
        category,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}