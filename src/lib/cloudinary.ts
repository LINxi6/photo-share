import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "",
  api_key: process.env.CLOUDINARY_API_KEY || "",
  api_secret: process.env.CLOUDINARY_API_SECRET || "",
  secure: true,
});

export default cloudinary;

export async function listAlbumPhotos(albumId: string) {
  try {
    const result = await cloudinary.search
      .expression(`folder:photo-share/${albumId}`)
      .sort_by("created_at", "desc")
      .max_results(100)
      .execute();

    return (result.resources || []).map((r: any) => ({
      id: r.public_id,
      url: r.secure_url,
      width: r.width,
      height: r.height,
      createdAt: r.created_at,
    }));
  } catch (error) {
    console.error("listAlbumPhotos error:", error);
    return [];
  }
}