// app/page.js
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import HomeClient from "@/components/HomeClient";



export default async function Home() {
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
