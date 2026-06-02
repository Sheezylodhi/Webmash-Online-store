import mongoose from "mongoose";
import dotenv from "dotenv";
import { Product } from "../src/lib/models/Product.js";
import { uploadImage } from "../utils/uploadImage.js";

dotenv.config();

const processImages = async (products) => {
  for (let product of products) {
    for (let variant of product.variants) {
      const uploadedImages = [];

      for (let img of variant.images) {
        const url = await uploadImage(img);
        uploadedImages.push(url);
      }

      variant.images = uploadedImages;
    }
  }
};

const products = [
     //--- MEN: CLOTHING ---
  { name: "Men's Classic T-Shirt", description: "Premium cotton tee.", basePrice: 1500, mainCategory: "men", middleCategory: "clothing", subcategory: "t-shirts", variants: [{ color: "black", images: ["tshirt.jpg"], sizes: [{ size: "M", stock: 10, price: 1500 }] }] },
  { name: "Men's Polo Shirt", description: "Casual polo.", basePrice: 2000, mainCategory: "men", middleCategory: "clothing", subcategory: "polo shirts", variants: [{ color: "navy", images: ["poloshirts.jpg"], sizes: [{ size: "L", stock: 10, price: 2000 }] }] },
  { name: "Casual Denim Shirt", description: "Soft denim fabric.", basePrice: 2500, mainCategory: "men", middleCategory: "clothing", subcategory: "casual shirts", variants: [{ color: "blue", images: ["casualshirts.jpg"], sizes: [{ size: "M", stock: 5, price: 2500 }] }] },
  { name: "Formal White Shirt", description: "Crisp formal shirt.", basePrice: 3000, mainCategory: "men", middleCategory: "clothing", subcategory: "formal shirts", variants: [{ color: "white", images: ["formalshirt.jpg"], sizes: [{ size: "40", stock: 8, price: 3000 }] }] },
  { name: "Classic Hoodie", description: "Warm fleece hoodie.", basePrice: 3500, mainCategory: "men", middleCategory: "clothing", subcategory: "hoodies & sweatshirts", variants: [{ color: "grey", images: ["hoodies&sweatshirts.jpg"], sizes: [{ size: "L", stock: 6, price: 3500 }] }] },
  { name: "Leather Jacket", description: "Stylish leather finish.", basePrice: 8000, mainCategory: "men", middleCategory: "clothing", subcategory: "jackets & coats", variants: [{ color: "brown", images: ["jackets&coats.jpg"], sizes: [{ size: "M", stock: 3, price: 8000 }] }] },
  { name: "Slim Fit Jeans", description: "Comfortable stretch denim.", basePrice: 3000, mainCategory: "men", middleCategory: "clothing", subcategory: "jeans", variants: [{ color: "black", images: ["jeans.jpg"], sizes: [{ size: "32", stock: 10, price: 3000 }] }] },
  { name: "Chino Trousers", description: "Perfect for smart casuals.", basePrice: 2800, mainCategory: "men", middleCategory: "clothing", subcategory: "trousers & chinos", variants: [{ color: "khaki", images: ["trousers & chinos.jpg"], sizes: [{ size: "32", stock: 7, price: 2800 }] }] },
  { name: "Sports Shorts", description: "Lightweight active shorts.", basePrice: 1200, mainCategory: "men", middleCategory: "clothing", subcategory: "shorts", variants: [{ color: "black", images: ["shorts.jpg"], sizes: [{ size: "M", stock: 12, price: 1200 }] }] },
  { name: "Activewear Jersey", description: "Breathable sport jersey.", basePrice: 1800, mainCategory: "men", middleCategory: "clothing", subcategory: "activewear", variants: [{ color: "red", images: ["activewear.jpg"], sizes: [{ size: "L", stock: 5, price: 1800 }] }] },

 //  --- MEN: ETHNIC & OTHERS ---
  { name: "Cotton Shalwar Kameez", description: "Traditional comfort.", basePrice: 4000, mainCategory: "men", middleCategory: "ethnic wear", subcategory: "shalwar kameez", variants: [{ color: "white", images: ["shalwar kameez.jpg"], sizes: [{ size: "L", stock: 5, price: 4000 }] }] },
  { name: "Designer Kurta", description: "Embroidered kurta.", basePrice: 3500, mainCategory: "men", middleCategory: "ethnic wear", subcategory: "kurta", variants: [{ color: "blue", images: ["kurta.jpg"], sizes: [{ size: "M", stock: 6, price: 3500 }] }] },
  { name: "Running Sneakers", description: "Ultra-cushion sole.", basePrice: 5000, mainCategory: "men", middleCategory: "footwear", subcategory: "sneakers", variants: [{ color: "grey", images: ["sneakers.jpg"], sizes: [{ size: "42", stock: 8, price: 5000 }] }] },
  { name: "Formal Leather Shoes", description: "Classic formal wear.", basePrice: 6000, mainCategory: "men", middleCategory: "footwear", subcategory: "formal shoes", variants: [{ color: "black", images: ["formal shoes.jpg"], sizes: [{ size: "41", stock: 4, price: 6000 }] }] },
  { name: "Casual Sandals", description: "Summer open-toe sandals.", basePrice: 2000, mainCategory: "men", middleCategory: "footwear", subcategory: "sandals", variants: [{ color: "brown", images: ["sandals.jpg"], sizes: [{ size: "40", stock: 10, price: 2000 }] }] },

   //--- MEN: ACCESSORIES ---
  { name: "Classic Analog Watch", description: "Stainless steel strap watch.", basePrice: 5000, mainCategory: "men", middleCategory: "accessories", subcategory: "watches", variants: [{ color: "silver", images: ["Stainless steel strap watch.jpg"], sizes: [{ size: "OS", stock: 10, price: 5000 }] }] },
  { name: "Leather Formal Belt", description: "Genuine leather belt.", basePrice: 1200, mainCategory: "men", middleCategory: "accessories", subcategory: "belts", variants: [{ color: "black", images: ["Genuine leather belt.jpg"], sizes: [{ size: "32-36", stock: 15, price: 1200 }] }] },
  { name: "Slim Leather Wallet", description: "Bifold card holder.", basePrice: 1500, mainCategory: "men", middleCategory: "accessories", subcategory: "wallets", variants: [{ color: "brown", images: ["Bifold card holder.jpg"], sizes: [{ size: "OS", stock: 20, price: 1500 }] }] },
  { name: "Baseball Cap", description: "Cotton baseball cap.", basePrice: 800, mainCategory: "men", middleCategory: "accessories", subcategory: "caps & hats", variants: [{ color: "white", images: ["Cotton baseball cap..jpg"], sizes: [{ size: "OS", stock: 12, price: 800 }] }] },
  { name: "Aviator Sunglasses", description: "Polarized UV protection.", basePrice: 2000, mainCategory: "men", middleCategory: "accessories", subcategory: "sunglasses", variants: [{ color: "black", images: ["Polarized UV protection.jpg"], sizes: [{ size: "OS", stock: 8, price: 2000 }] }] },

  // --- WOMEN: CLOTHING ---
  { name: "Floral Summer Top", description: "Light fabric.", basePrice: 1800, mainCategory: "women", middleCategory: "clothing", subcategory: "tops & blouses", variants: [{ color: "multi", images: ["tops & blouses.jpg"], sizes: [{ size: "S", stock: 10, price: 1800 }] }] },
  { name: "Casual Women's Tee", description: "Comfort fit.", basePrice: 1200, mainCategory: "women", middleCategory: "clothing", subcategory: "t-shirts", variants: [{ color: "pink", images: ["t-shirts.jpg"], sizes: [{ size: "M", stock: 15, price: 1200 }] }] },
  { name: "Elegant Evening Dress", description: "Party wear.", basePrice: 5000, mainCategory: "women", middleCategory: "clothing", subcategory: "dresses", variants: [{ color: "black", images: ["dresses.jpg"], sizes: [{ size: "M", stock: 5, price: 5000 }] }] },
  { name: "Embroidered Kurti", description: "Traditional design.", basePrice: 2500, mainCategory: "women", middleCategory: "clothing", subcategory: "kurtis & kurtas", variants: [{ color: "red", images: ["kurtis & kurtas.jpg"], sizes: [{ size: "L", stock: 8, price: 2500 }] }] },
  { name: "Co-ord Set", description: "Matching trendy set.", basePrice: 4000, mainCategory: "women", middleCategory: "clothing", subcategory: "co-ord sets", variants: [{ color: "beige", images: ["co-ord sets.jpg"], sizes: [{ size: "S", stock: 6, price: 4000 }] }] },

  // --- WOMEN: ETHNIC WEAR ---
  { name: "Elegant Abaya", description: "Minimalist black abaya.", basePrice: 4500, mainCategory: "women", middleCategory: "ethnic wear", subcategory: "abaya", variants: [{ color: "black", images: ["abaya.jpg"], sizes: [{ size: "M", stock: 5, price: 4500 }] }] },
  { name: "Traditional Saree", description: "Silk saree with gold border.", basePrice: 7000, mainCategory: "women", middleCategory: "ethnic wear", subcategory: "saree", variants: [{ color: "maroon", images: ["saree.jpg"], sizes: [{ size: "OS", stock: 3, price: 7000 }] }] },
  { name: "Bridal Lehenga", description: "Heavy embroidered lehenga.", basePrice: 15000, mainCategory: "women", middleCategory: "ethnic wear", subcategory: "lehenga", variants: [{ color: "red", images: ["lehenga.jpg"], sizes: [{ size: "L", stock: 2, price: 15000 }] }] },

  // --- WOMEN: ETHNIC WEAR ---
  { name: "Stiletto Heels", description: "Classic pointed heels.", basePrice: 3500, mainCategory: "women", middleCategory: "footwear", subcategory: "heels", variants: [{ color: "nude", images: ["heels.jpg"], sizes: [{ size: "38", stock: 8, price: 3500 }] }] },
  { name: "Comfortable Flats", description: "Daily wear flat sandals.", basePrice: 1500, mainCategory: "women", middleCategory: "footwear", subcategory: "flats", variants: [{ color: "beige", images: ["flats.jpg"], sizes: [{ size: "37", stock: 12, price: 1500 }] }] },
  { name: "Fashion Sneakers", description: "Casual white sneakers.", basePrice: 2500, mainCategory: "women", middleCategory: "footwear", subcategory: "sneakers", variants: [{ color: "white", images: ["sneakers.jpg"], sizes: [{ size: "38", stock: 10, price: 2500 }] }] },

 //  --- WOMEN: ACCESSORIES ---
  { name: "Leather Handbag", description: "Spacious tote bag.", basePrice: 3000, mainCategory: "women", middleCategory: "accessories", subcategory: "handbags", variants: [{ color: "brown", images: ["handbags.jpg"], sizes: [{ size: "OS", stock: 6, price: 3000 }] }] },
  { name: "Gold Plated Necklace", description: "Minimalist jewelry set.", basePrice: 2000, mainCategory: "women", middleCategory: "accessories", subcategory: "jewelry", variants: [{ color: "gold", images: ["jewelry.jpg"], sizes: [{ size: "OS", stock: 15, price: 2000 }] }] },
  { name: "Silk Scarf", description: "Soft patterned scarf.", basePrice: 800, mainCategory: "women", middleCategory: "accessories", subcategory: "scarves", variants: [{ color: "multi", images: ["scarves.jpg"], sizes: [{ size: "OS", stock: 20, price: 800 }] }] },
  { name: "Ladies Wrist Watch", description: "Elegant rose-gold watch.", basePrice: 4000, mainCategory: "women", middleCategory: "accessories", subcategory: "watches", variants: [{ color: "rose-gold", images: ["watches"], sizes: [{ size: "OS", stock: 5, price: 4000 }] }] },


  // --- BOYS: CLOTHING & FOOTWEAR ---
  { name: "Boys Graphic T-Shirt", description: "Soft cotton tee.", basePrice: 900, mainCategory: "boys", middleCategory: "clothing", subcategory: "t-shirts", variants: [{ color: "blue", images: ["tshirt1.jpg"], sizes: [{ size: "10", stock: 10, price: 900 }] }] },
  { name: "Boys Formal Shirt", description: "Perfect for events.", basePrice: 1200, mainCategory: "boys", middleCategory: "clothing", subcategory: "shirts", variants: [{ color: "white", images: ["formalshirt.jpg"], sizes: [{ size: "12", stock: 8, price: 1200 }] }] },
  { name: "Boys Denim Jeans", description: "Stretchable denim.", basePrice: 1500, mainCategory: "boys", middleCategory: "clothing", subcategory: "jeans", variants: [{ color: "blue", images: ["jeans.jpg"], sizes: [{ size: "10", stock: 12, price: 1500 }] }] },
  { name: "Boys Casual Shorts", description: "Summer essential.", basePrice: 800, mainCategory: "boys", middleCategory: "clothing", subcategory: "shorts", variants: [{ color: "khaki", images: ["shorts.jpg"], sizes: [{ size: "8", stock: 15, price: 800 }] }] },
  { name: "Boys School Uniform", description: "Durable school wear.", basePrice: 1500, mainCategory: "boys", middleCategory: "school wear", subcategory: "uniform", variants: [{ color: "grey", images: ["uniform.jpg"], sizes: [{ size: "12", stock: 20, price: 1500 }] }] },
  { name: "Boys Fleece Hoodie", description: "Warm and cozy.", basePrice: 1800, mainCategory: "boys", middleCategory: "clothing", subcategory: "hoodies", variants: [{ color: "black", images: ["hoodies&sweatshirts.jpg"], sizes: [{ size: "10", stock: 6, price: 1800 }] }] },
  { name: "Boys Sport Sneakers", description: "Comfortable sole.", basePrice: 2000, mainCategory: "boys", middleCategory: "footwear", subcategory: "sneakers", variants: [{ color: "grey", images: ["sneakers.jpg"], sizes: [{ size: "32", stock: 10, price: 2000 }] }] },
  { name: "Boys Casual Sandals", description: "Easy to wear.", basePrice: 1200, mainCategory: "boys", middleCategory: "footwear", subcategory: "sandals", variants: [{ color: "brown", images: ["sandals.jpg"], sizes: [{ size: "30", stock: 10, price: 1200 }] }] },

  // --- GIRLS: CLOTHING & FOOTWEAR ---
  { name: "Girls Fancy Frock", description: "Beautiful party wear.", basePrice: 2200, mainCategory: "girls", middleCategory: "clothing", subcategory: "frocks", variants: [{ color: "pink", images: ["frocks.jpg"], sizes: [{ size: "10", stock: 10, price: 2200 }] }] },
  { name: "Girls Casual Top", description: "Soft everyday top.", basePrice: 900, mainCategory: "girls", middleCategory: "clothing", subcategory: "tops", variants: [{ color: "yellow", images: ["tops.jpg"], sizes: [{ size: "8", stock: 12, price: 900 }] }] },
  { name: "Girls Denim Skirt", description: "Stylish skirt.", basePrice: 1100, mainCategory: "girls", middleCategory: "clothing", subcategory: "skirts", variants: [{ color: "blue", images: ["skirts.jpg"], sizes: [{ size: "10", stock: 8, price: 1100 }] }] },
  { name: "Girls Floral Dress", description: "Summer floral dress.", basePrice: 1800, mainCategory: "girls", middleCategory: "clothing", subcategory: "dresses", variants: [{ color: "white", images: ["dresses.jpg"], sizes: [{ size: "12", stock: 5, price: 1800 }] }] },
  { name: "Girls Cotton Leggings", description: "Stretchy leggings.", basePrice: 700, mainCategory: "girls", middleCategory: "clothing", subcategory: "leggings", variants: [{ color: "black", images: ["leggings.jpg"], sizes: [{ size: "8", stock: 20, price: 700 }] }] },
  { name: "Girls Cozy Hoodie", description: "Soft fleece hoodie.", basePrice: 1500, mainCategory: "girls", middleCategory: "clothing", subcategory: "hoodies", variants: [{ color: "purple", images: ["hoodies&sweatshirts.jpg"], sizes: [{ size: "10", stock: 7, price: 1500 }] }] },
  { name: "Girls Comfort Flats", description: "Elegant flat shoes.", basePrice: 1400, mainCategory: "girls", middleCategory: "footwear", subcategory: "flats", variants: [{ color: "silver", images: ["flats.jpg"], sizes: [{ size: "30", stock: 10, price: 1400 }] }] },
  { name: "Girls Sport Sneakers", description: "For active kids.", basePrice: 1900, mainCategory: "girls", middleCategory: "footwear", subcategory: "sneakers", variants: [{ color: "white", images: ["sneakers.jpg"], sizes: [{ size: "32", stock: 8, price: 1900 }] }] },

  // --- ACCESSORIES (GLOBAL STYLE) ---
  { name: "Men's Travel Bag", description: "Spacious duffle bag.", basePrice: 4500, mainCategory: "men", middleCategory: "accessories", subcategory: "bags", variants: [{ color: "black", images: ["bagmen.jpg"], sizes: [{ size: "L", stock: 5, price: 4500 }] }] },
  { name: "Women's Stylish Bag", description: "Elegant handbag.", basePrice: 3800, mainCategory: "women", middleCategory: "accessories", subcategory: "bags", variants: [{ color: "tan", images: ["handbags.jpg"], sizes: [{ size: "M", stock: 6, price: 3800 }] }] },
  { name: "Urban Backpack", description: "Laptop-friendly bag.", basePrice: 3200, mainCategory: "men", middleCategory: "accessories", subcategory: "backpacks", variants: [{ color: "grey", images: ["backpacksmen.jpg"], sizes: [{ size: "OS", stock: 10, price: 3200 }] }] },
  { name: "Professional Makeup Kit", description: "All-in-one beauty kit.", basePrice: 5500, mainCategory: "women", middleCategory: "beauty", subcategory: "makeup", variants: [{ color: "nude", images: ["makeupwomen.jpg"], sizes: [{ size: "Standard", stock: 4, price: 5500 }] }] },
  { name: "Organic Skincare Set", description: "Glowing skin care.", basePrice: 2800, mainCategory: "women", middleCategory: "beauty", subcategory: "skincare", variants: [{ color: "natural", images: ["skincare.jpg"], sizes: [{ size: "Kit", stock: 10, price: 2800 }] }] },

];

// ================= DB CONNECT =================
async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected 🚀");

     //convert local images → cloudinary URLs
    await processImages(products);

    await Product.deleteMany();
    await Product.insertMany(products);

    console.log("All Products Seeded with Cloudinary Images 💥");

    process.exit();
  } catch (error) {
    console.log("Error:", error);
    process.exit(1);
  }
}

seedDB();