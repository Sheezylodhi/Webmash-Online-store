import mongoose from "mongoose";
import dotenv from "dotenv";
import { Category } from "../src/lib/models/Category.js";

dotenv.config();

const categories = [
  // ================= MEN =================

  // Clothing
  { mainCategory: "men", middleCategory: "clothing", subcategory: "t-shirts" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "polo shirts" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "casual shirts" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "formal shirts" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "hoodies & sweatshirts" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "jackets & coats" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "jeans" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "trousers & chinos" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "shorts" },
  { mainCategory: "men", middleCategory: "clothing", subcategory: "activewear" },

  // Ethnic
  { mainCategory: "men", middleCategory: "ethnic wear", subcategory: "shalwar kameez" },
  { mainCategory: "men", middleCategory: "ethnic wear", subcategory: "kurta" },

  // Footwear
  { mainCategory: "men", middleCategory: "footwear", subcategory: "sneakers" },
  { mainCategory: "men", middleCategory: "footwear", subcategory: "formal shoes" },
  { mainCategory: "men", middleCategory: "footwear", subcategory: "sandals" },

  // Accessories
  { mainCategory: "men", middleCategory: "accessories", subcategory: "watches" },
  { mainCategory: "men", middleCategory: "accessories", subcategory: "belts" },
  { mainCategory: "men", middleCategory: "accessories", subcategory: "wallets" },
  { mainCategory: "men", middleCategory: "accessories", subcategory: "caps & hats" },
  { mainCategory: "men", middleCategory: "accessories", subcategory: "sunglasses" },

  // ================= WOMEN =================

  // Clothing
  { mainCategory: "women", middleCategory: "clothing", subcategory: "tops & blouses" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "t-shirts" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "dresses" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "kurtis & kurtas" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "co-ord sets" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "jeans" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "skirts" },
  { mainCategory: "women", middleCategory: "clothing", subcategory: "hoodies" },

  // Ethnic
  { mainCategory: "women", middleCategory: "ethnic wear", subcategory: "abaya" },
  { mainCategory: "women", middleCategory: "ethnic wear", subcategory: "saree" },
  { mainCategory: "women", middleCategory: "ethnic wear", subcategory: "lehenga" },

  // Footwear
  { mainCategory: "women", middleCategory: "footwear", subcategory: "heels" },
  { mainCategory: "women", middleCategory: "footwear", subcategory: "flats" },
  { mainCategory: "women", middleCategory: "footwear", subcategory: "sneakers" },

  // Accessories
  { mainCategory: "women", middleCategory: "accessories", subcategory: "handbags" },
  { mainCategory: "women", middleCategory: "accessories", subcategory: "jewelry" },
  { mainCategory: "women", middleCategory: "accessories", subcategory: "scarves" },
  { mainCategory: "women", middleCategory: "accessories", subcategory: "watches" },

  // ================= BOYS =================

  { mainCategory: "boys", middleCategory: "clothing", subcategory: "t-shirts" },
  { mainCategory: "boys", middleCategory: "clothing", subcategory: "shirts" },
  { mainCategory: "boys", middleCategory: "clothing", subcategory: "jeans" },
  { mainCategory: "boys", middleCategory: "clothing", subcategory: "shorts" },
  { mainCategory: "boys", middleCategory: "school wear", subcategory: "uniform" },
  { mainCategory: "boys", middleCategory: "clothing", subcategory: "hoodies" },

  { mainCategory: "boys", middleCategory: "footwear", subcategory: "sneakers" },
  { mainCategory: "boys", middleCategory: "footwear", subcategory: "sandals" },

  // ================= GIRLS =================

  { mainCategory: "girls", middleCategory: "clothing", subcategory: "frocks" },
  { mainCategory: "girls", middleCategory: "clothing", subcategory: "tops" },
  { mainCategory: "girls", middleCategory: "clothing", subcategory: "skirts" },
  { mainCategory: "girls", middleCategory: "clothing", subcategory: "dresses" },
  { mainCategory: "girls", middleCategory: "clothing", subcategory: "leggings" },
  { mainCategory: "girls", middleCategory: "clothing", subcategory: "hoodies" },

  { mainCategory: "girls", middleCategory: "footwear", subcategory: "flats" },
  { mainCategory: "girls", middleCategory: "footwear", subcategory: "sneakers" },

  // ================= ACCESSORIES (GLOBAL STYLE) =================

  { mainCategory: "men", middleCategory: "accessories", subcategory: "bags" },
  { mainCategory: "women", middleCategory: "accessories", subcategory: "bags" },
  { mainCategory: "men", middleCategory: "accessories", subcategory: "backpacks" },
  { mainCategory: "women", middleCategory: "beauty", subcategory: "makeup" },
  { mainCategory: "women", middleCategory: "beauty", subcategory: "skincare" },
];

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected 🚀");

    await Category.deleteMany();

    await Category.insertMany(categories);

    console.log("Professional categories seeded successfully 💥");

    process.exit();
  } catch (error) {
    console.log("Error:", error);
    process.exit(1);
  }
}

seedDB();