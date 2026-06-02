import cloudinary from "../src/lib/cloudinary.js";
import path from "path";

export const uploadImage = async (filePath) => {
  try {
    const fullPath = path.join(process.cwd(), "public", filePath);

    const result = await cloudinary.uploader.upload(fullPath, {
      folder: "ecommerce-products",
    });

    return result.secure_url;
  } catch (error) {
    console.log("Upload error:", error);
    return null;
  }
};