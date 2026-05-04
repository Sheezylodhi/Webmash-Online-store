import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";

export async function POST(req) {
  try {
    await connectDB();
    const { email, otp } = await req.json();

    const user = await User.findOne({ email: email.toLowerCase(), otp });

    if (!user) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    user.isVerified = true;
    user.otp = undefined; // Clear OTP after success
    await user.save();

    return NextResponse.json({ success: true, message: "Verified successfully!" });
  } catch (err) {
    return NextResponse.json({ error: "Verification error" }, { status: 500 });
  }
}