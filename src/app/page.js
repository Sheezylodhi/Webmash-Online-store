// app/page.js
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import HomeClient from "@/components/HomeClient";
import ShopTheLook from "@/components/ShopTheLook";
export const dynamic = "force-dynamic";

// 1. Database connection aur Model import karein
// (Apne folders ke hisaab se path check kar lein)
import { connectDB } from "@/lib/db"; 
import {Product} from "@/lib/models/Product"; 

async function getProducts() {
  try {
    // Direct Database Connection
    await connectDB();

    // Direct Query: API call ki ab zaroorat nahi
    // .lean() isliye taaki plain JS object mile jo fast hota hai
   const products = await Product.find({}).lean().exec();

    // IMP: MongoDB ke _id aur dates ko string mein convert karna zaroori hai 
    // taaki wo Client Component (HomeClient) mein sahi se pass ho sakein.
    return JSON.parse(JSON.stringify(products));
  } catch (error) {
    console.error("Error fetching products from DB:", error);
    return [];
  }
}

export default async function Home() {
  // Direct DB se data mangwaya
  const products = await getProducts();

  return (
    <div className="min-h-screen bg-white relative">
      <Navbar />
      <HomeClient products={products} />
      
      <Footer />
      <CartSidebar />
    </div>
  );
}