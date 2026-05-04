import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order.js";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    await connectDB();
    const auth = req.headers.get("authorization");
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const token = auth.split(" ")[1];
    jwt.verify(token, process.env.JWT_SECRET);

    const { orderId, status } = await req.json();

    // Logic: Agar status 'delivered' hai toh paymentStatus ko bhi 'paid' kar do
    const updateData = { deliveryStatus: status };
    if (status === "delivered") {
      updateData.paymentStatus = "paid";
    }

    const order = await Order.findByIdAndUpdate(orderId, updateData, { new: true });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Email sirf tab bhejenge jab status 'delivered' hoga
    if (status === "delivered") {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });

      const productRows = order.items.map(item => `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px; font-family: sans-serif; font-size: 14px;">${item.name}</td>
          <td style="padding: 10px; text-align: right;">
            <a href="${process.env.NEXT_PUBLIC_URL}/reviews/submit?oid=${order._id}&pid=${item.productId}" 
               style="background: #000; color: #fff; padding: 8px 15px; text-decoration: none; border-radius: 8px; font-size: 12px; font-weight: bold;">
               Review
            </a>
          </td>
        </tr>
      `).join("");

      await transporter.sendMail({
        from: `"Nexus Store" <${process.env.EMAIL_USER}>`,
        to: order.email,
        subject: `Delivered: Order #${order.orderNumber}`,
        html: `<div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 20px;">
                <h2 style="color: #10b981;">Delivered! 🛍️</h2>
                <p>Order <b>#${order.orderNumber}</b> has been delivered and payment marked as <b>PAID</b>.</p>
                <table>${productRows}</table>
              </div>`
      });
    }

    return NextResponse.json({ success: true, order });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}