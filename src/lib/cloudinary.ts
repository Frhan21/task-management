import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "",
  api_key: process.env.CLOUDINARY_API_KEY || "",
  api_secret: process.env.CLOUDINARY_API_SECRET || "",
  // Tanpa ini, error Admin API membawa api_key:api_secret dan bisa ikut tercatat di log.
  hide_sensitive: true,
});

export default cloudinary;
