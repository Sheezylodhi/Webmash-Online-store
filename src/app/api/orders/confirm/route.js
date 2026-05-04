import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { Product } from "@/lib/models/Product"; // Product model import karna mat bhoolna
import Stripe from "stripe";
import nodemailer from "nodemailer";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  try {
    await connectDB();
    const { session_id } = await req.json();

    if (!session_id) return NextResponse.json({ error: "Session ID missing" }, { status: 400 });

    const session = await stripe.checkout.sessions.retrieve(session_id);
    const orderId = session.metadata.orderId;

    if (!orderId) return NextResponse.json({ error: "Order ID missing in metadata" }, { status: 400 });

    // 1. Order status update karein
    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus: "paid", paymentMethod: "online" },
      { new: true }
    );

    if (!order) return NextResponse.json({ error: "Order not found in database" }, { status: 404 });

    // 🔥 STOCK MINUS LOGIC 🔥
    try {
      // Order mein jitne bhi items hain, un sabka stock bari bari minus hoga
      const stockUpdates = order.cartItems.map(async (item) => {
        return Product.updateOne(
          { 
            _id: item.productId, 
            "variants.color": item.color 
          },
          { 
            $inc: { "variants.$[v].sizes.$[s].stock": -item.quantity } 
          },
          {
            arrayFilters: [
              { "v.color": item.color },
              { "s.size": item.size }
            ]
          }
        );
      });

      await Promise.all(stockUpdates);
      console.log("Stock successfully updated for Order:", order._id);
    } catch (stockErr) {
      // Agar stock update fail ho jaye, tab bhi email chali jani chahiye
      console.error("Stock Update Error:", stockErr.message);
    }

    // --- Email Logic (Wohi purani jo aapne di thi) ---
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });

      const recipientEmail = order.email || session.customer_email;
      const orderDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

      // 1. CUSTOMER EMAIL
      const customerMailOptions = {
        from: `"YOUR BRAND" <${process.env.EMAIL_USER}>`,
        to: recipientEmail,
        subject: `Your order #${order.orderNumber} is confirmed!`,
        html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f9f9f9; padding: 20px; color: #1a1a1a;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; shadow: 0 4px 6px rgba(0,0,0,0.05);">
            <!-- Header -->
            <div style="background-color: #000000; padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; letter-spacing: -1px;">YOUR BRAND</h1>
            </div>
            
            <!-- Body -->
            <div style="padding: 40px 30px;">
              <h2 style="font-size: 22px; margin-bottom: 20px;">Thank you for your purchase, ${order.customerName}!</h2>
              <p style="color: #666666; line-height: 1.6;">We've received your order and are getting it ready for shipment. You'll receive another email with a tracking number once it ships.</p>
              
              <!-- Order Info Box -->
              <div style="background-color: #f8f8f8; border-radius: 12px; padding: 20px; margin: 30px 0;">
                <table width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="color: #888888; font-size: 12px; text-transform: uppercase; tracking-spacing: 1px;">Order Number</td>
                    <td style="color: #888888; font-size: 12px; text-transform: uppercase; tracking-spacing: 1px; text-align: right;">Order Date</td>
                  </tr>
                  <tr>
                    <td style="font-weight: bold; padding-top: 5px;">#${order.orderNumber}</td>
                    <td style="font-weight: bold; padding-top: 5px; text-align: right;">${orderDate}</td>
                  </tr>
                </table>
              </div>

              <!-- Summary -->
              <h3 style="font-size: 16px; border-bottom: 1px solid #eeeeee; padding-bottom: 10px;">Order Summary</h3>
              <table width="100%" style="margin-top: 15px;">
                <tr>
                  <td style="padding: 10px 0; color: #666666;">Total Amount</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold; font-size: 18px;">PKR ${order.totalAmount}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666666;">Payment Status</td>
                  <td style="padding: 10px 0; text-align: right; color: #27ae60; font-weight: bold; text-transform: uppercase; font-size: 12px;">Paid Successfully</td>
                </tr>
              </table>

              <div style="text-align: center; margin-top: 40px;">
                <a href="${process.env.NEXT_PUBLIC_BASE_URL}/success?orderId=${order._id}" style="background-color: #000000; color: #ffffff; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">VIEW ORDER STATUS</a>
              </div>
            </div>

            <!-- Footer -->
            <div style="background-color: #f1f1f1; padding: 30px; text-align: center; color: #999999; font-size: 12px;">
              <p style="margin-bottom: 10px;">Questions? Contact our support at support@yourbrand.com</p>
              <p style="margin: 0;">&copy; 2026 Your Brand Inc. All rights reserved.</p>
              <p style="margin-top: 5px;">Karachi, Pakistan</p>
            </div>
          </div>
        </div>
        `
      };

      // 2. ADMIN NOTIFICATION EMAIL
      const adminMailOptions = {
        from: `"System Alerts" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER,
        subject: `🚨 NEW ORDER RECEIVED: #${order.orderNumber}`,
        html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <div style="border: 2px solid #000; padding: 20px; border-radius: 10px;">
            <h2 style="color: #000; border-bottom: 1px solid #ddd; padding-bottom: 10px;">New Sales Alert!</h2>
            <p><strong>Customer:</strong> ${order.customerName}</p>
            <p><strong>Email:</strong> ${recipientEmail}</p>
            <p><strong>Amount:</strong> PKR ${order.totalAmount}</p>
            <p><strong>Method:</strong> Stripe Online</p>
            <p><strong>Order ID:</strong> ${order._id}</p>
            <hr />
            <p style="font-size: 12px; color: #666;">Please log in to the dashboard to process this shipment.</p>
          </div>
        </div>
        `
      };

      await Promise.all([
        transporter.sendMail(customerMailOptions),
        transporter.sendMail(adminMailOptions)
      ]);

    } catch (mailErr) {
      console.error("Email sending failed:", mailErr.message);
    }

    return NextResponse.json({ success: true, order });

  } catch (err) {
    console.error("CRITICAL CONFIRM ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}