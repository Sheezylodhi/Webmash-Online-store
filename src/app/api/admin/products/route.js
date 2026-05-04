import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { Order } from "@/lib/models/Order";
import { Review } from "@/lib/models/Review";

export async function GET(req) {
  try {
    await connectDB();
    const products = await Product.find({}).lean();
    
    // Har product ke liye orders aur reviews count karein
    const productsWithStats = await Promise.all(products.map(async (p) => {
      const orderCount = await Order.countDocuments({ "items.productId": p._id });
      const reviewCount = await Review.countDocuments({ productId: p._id });
      
      // Total stock calculate karein (saare variants aur sizes ka sum)
      const totalStock = p.variants.reduce((acc, variant) => {
        return acc + variant.sizes.reduce((sAcc, size) => sAcc + (size.stock || 0), 0);
      }, 0);

      return {
        ...p,
        totalOrders: orderCount,
        totalReviews: reviewCount,
        totalStock: totalStock
      };
    }));

    return new Response(JSON.stringify(productsWithStats), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}