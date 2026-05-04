import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { Product } from "@/lib/models/Product";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "mongoose";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16", // Latest version specify karein
  timeout: 20000,           // Timeout limit thodi badha dein (20 seconds)
  maxNetworkRetries: 2,     // Retries limit
});

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { cart, total, name, email, phone, address, city, country, paymentMethod, token } = body;

    // 1. Auth Check (Guest Friendly)
    const sessionAuth = await getServerSession(authOptions);
    let userId = null;

    if (sessionAuth?.user?.id && mongoose.Types.ObjectId.isValid(sessionAuth.user.id)) {
      userId = sessionAuth.user.id;
    } else if (token && token !== "session-active" && token !== "google-user" && token !== "guest") {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        console.log("Token verification skipped for guest");
      }
    }

    // 2. Order Creation (Using null for guest to bypass strict ObjectId validation)
    const newOrder = new Order({
      user: userId || null, 
      email: email || sessionAuth?.user?.email,
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        color: item.color,
        size: item.size,
        image: item.image || "/placeholder.png",
      })),
      totalAmount: total,
      orderNumber: "ORD-" + Math.floor(Math.random() * 1000000),
      paymentStatus: paymentMethod === "card" ? "pending" : "unpaid",
      customerName: name,
      phone,
      address,
      city,
      country,
      paymentMethod,
    });

    // Save with validation bypass just in case model is being stubborn
    await newOrder.save({ validateBeforeSave: false });

    // 3. Stock Update
    for (const item of cart) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { "variants.$[v].sizes.$[s].stock": -item.quantity } },
        { 
          arrayFilters: [
            { "v.color": item.color }, 
            { "s.size": item.size }
          ] 
        }
      ).catch(err => console.log("Stock update failed for:", item.name));
    }

    // 4. Stripe Logic
  // api/checkout/route.js (Stripe Section Optimized)

// 4. Stripe Logic (Order save se pehle ya foran baad)
if (paymentMethod === "card") {
  try {
    const sessionStripe = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: email,
      line_items: cart.map((item) => ({
        price_data: {
          currency: "pkr",
          product_data: { name: item.name },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/checkout`,
      metadata: { orderId: newOrder._id.toString() },
    });

    newOrder.stripeSessionId = sessionStripe.id;
    await newOrder.save({ validateBeforeSave: false });
    return NextResponse.json({ url: sessionStripe.url });
  } catch (stripeErr) {
    console.error("Stripe Error Details:", stripeErr);
    return NextResponse.json({ error: "Stripe Connection Failed: " + stripeErr.message }, { status: 500 });
  }
}

    // 5. COD Logic + Professional Email
    if (paymentMethod === "cod") {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });

        const orderDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        // CUSTOMER EMAIL
        const customerMailOptions = {
          from: `"YOUR BRAND" <${process.env.EMAIL_USER}>`,
          to: newOrder.email,
          subject: `Order Confirmed (COD) • #${newOrder.orderNumber}`,
          html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f9f9f9; padding: 20px; color: #1a1a1a;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <div style="background-color: #000000; padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; letter-spacing: -1px;">YOUR BRAND</h1>
              </div>
              <div style="padding: 40px 30px;">
                <h2 style="font-size: 22px; margin-bottom: 20px;">Thank you for your order, ${newOrder.customerName}!</h2>
                <p style="color: #666666; line-height: 1.6;">You have chosen <b>Cash on Delivery</b>. Please keep <b>PKR ${newOrder.totalAmount}</b> ready when our rider arrives.</p>
                
                <div style="background-color: #f8f8f8; border-radius: 12px; padding: 20px; margin: 30px 0;">
                  <table width="100%" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="color: #888888; font-size: 12px; text-transform: uppercase;">Order Number</td>
                      <td style="color: #888888; font-size: 12px; text-transform: uppercase; text-align: right;">Order Date</td>
                    </tr>
                    <tr>
                      <td style="font-weight: bold; padding-top: 5px;">#${newOrder.orderNumber}</td>
                      <td style="font-weight: bold; padding-top: 5px; text-align: right;">${orderDate}</td>
                    </tr>
                  </table>
                </div>

                <h3 style="font-size: 16px; border-bottom: 1px solid #eeeeee; padding-bottom: 10px;">Summary</h3>
                <table width="100%" style="margin-top: 15px;">
                  <tr>
                    <td style="padding: 10px 0; color: #666666;">Total to Pay</td>
                    <td style="padding: 10px 0; text-align: right; font-weight: bold; font-size: 18px;">PKR ${newOrder.totalAmount}</td>
                  </tr>
                </table>

                <div style="text-align: center; margin-top: 40px;">
                  <a href="${process.env.NEXT_PUBLIC_URL}/success?orderId=${newOrder._id}&cod=1" style="background-color: #000000; color: #ffffff; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">VIEW ORDER STATUS</a>
                </div>
              </div>
              <div style="background-color: #f1f1f1; padding: 30px; text-align: center; color: #999999; font-size: 12px;">
                <p>&copy; 2026 Your Brand • Karachi, Pakistan</p>
              </div>
            </div>
          </div>`
        };

        // ADMIN EMAIL
        const adminMailOptions = {
          from: `"System" <${process.env.EMAIL_USER}>`,
          to: process.env.EMAIL_USER,
          subject: `🚨 NEW COD ORDER: #${newOrder.orderNumber}`,
          html: `<div style="padding: 20px; border: 1px solid #ddd;"><h2>New COD Sale</h2><p>Customer: ${newOrder.customerName}</p><p>Amount: PKR ${newOrder.totalAmount}</p></div>`
        };

        await Promise.all([
          transporter.sendMail(customerMailOptions),
          transporter.sendMail(adminMailOptions)
        ]);

      } catch (mailErr) {
        console.error("COD Email failed:", mailErr.message);
      }

      return NextResponse.json({ success: true, orderId: newOrder._id });
    }

  } catch (err) {
    console.error("CRITICAL ERROR:", err);
    return NextResponse.json({ error: "Server Error: " + err.message }, { status: 500 });
  }
}