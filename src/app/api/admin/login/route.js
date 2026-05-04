import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Admin } from "@/lib/models/Admin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    await connectDB();
    const { username, password } = await req.json();

    // 1. Validation check
    if (!username || !password) {
      return NextResponse.json(
        { error: "Please provide all credentials" },
        { status: 400 }
      );
    }

    // 2. Find admin and include sensitive data check
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // 3. Password matching
    const isMatch = await bcrypt.compare(password, admin.hashedPassword);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // 4. Generate JWT with more details if needed (id, role, etc)
    const token = jwt.sign(
      { 
        id: admin._id, 
        username: admin.username,
        role: "super_admin" // Hardcoded role for guard checks
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 5. Successful Response
    return NextResponse.json({
      success: true,
      message: "Authorization successful",
      token,
    });

  } catch (err) {
    console.error("Critical Login Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}