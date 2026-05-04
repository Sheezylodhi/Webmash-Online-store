import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";

export async function GET() {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return Response.json({ orders: [] }, { status: 401 });
    }

    // Hum email se search kar rahe hain. 
    // Iska faida ye hai ke agar usne login se pehle guest order kiya tha, 
    // tab bhi email same hone ki wajah se wo yahan show ho jayega.
    const orders = await Order.find({
      email: session.user.email.toLowerCase(),
    }).sort({ createdAt: -1 });

    return Response.json({ orders });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}