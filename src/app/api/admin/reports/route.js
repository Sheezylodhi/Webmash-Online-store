import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { Order } from "@/lib/models/Order";

export async function GET() {
  await connectDB();

  try {
    const products = await Product.find({}).lean();
    const orders = await Order.find({ paymentStatus: "paid" }).lean();

    const report = products.map((p) => {
      let totalQuantity = 0;
      let totalEarning = 0;

      orders.forEach((o) => {
        const items = o.items || o.cartItems || o.orderItems || [];
        const item = items.find(
          (i) => i.productId?.toString() === p._id.toString()
        );
        if (item) {
          totalQuantity += item.quantity;
          totalEarning += item.quantity * (item.price || p.basePrice || 0);
        }
      });

      // ✅ Fix: Get the first image from variants if available
      const displayImage = p.variants?.[0]?.images?.[0] || "";

      return {
        productId: p._id,
        name: p.name,
        image: displayImage,
        description: p.description,
        category: `${p.mainCategory} > ${p.subcategory}`,
        basePrice: p.basePrice,
        variants: p.variants || [], // For detailed view
        totalQuantity,
        totalEarning,
      };
    });

    const overallEarning = report.reduce((sum, p) => sum + p.totalEarning, 0);

    return Response.json({ report, overallEarning });
  } catch (err) {
    console.error("Reports error:", err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}