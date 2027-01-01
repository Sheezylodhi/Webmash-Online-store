import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Category } from "@/lib/models/Category";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function isAuthorized(req) {
  const auth = req.headers.get("authorization");

  if (!auth?.startsWith("Bearer ")) return false;

  try {
    const token = auth.split(" ")[1];

    jwt.verify(token, process.env.JWT_SECRET);

    return true;
  } catch {
    return false;
  }
}

// ==================== UPDATE CATEGORY ====================

export async function PUT(req, { params }) {
  try {
    if (!isAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid category ID" },
        { status: 400 }
      );
    }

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
      _id: { $ne: id },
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

    const category = await Category.findByIdAndUpdate(
      id,
      {
        mainCategory,
        middleCategory,
        subcategory,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Category updated successfully",
      category,
    });

  } catch (error) {
    console.error("UPDATE CATEGORY ERROR:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

// ==================== DELETE CATEGORY ====================

export async function DELETE(req, { params }) {
  try {
    if (!isAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid category ID" },
        { status: 400 }
      );
    }

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    });

  } catch (error) {
    console.error("DELETE CATEGORY ERROR:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}