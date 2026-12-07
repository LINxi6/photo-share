import { NextRequest, NextResponse } from "next/server";
import { listAlbumPhotos } from "@/lib/cloudinary";
import {
  getOrCreateAlbum,
  getScanStats,
  recordScan,
  updateAlbumTitle,
} from "@/lib/store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Album ID required" }, { status: 400 });
  }

  const country =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    undefined;
  const city = request.headers.get("x-vercel-ip-city") || undefined;
  const region =
    request.headers.get("x-vercel-ip-country-region") || undefined;

  const isManage = request.nextUrl.searchParams.get("manage") === "1";
  if (!isManage) {
    await recordScan(id, { country, city, region });
  }

  const album = await getOrCreateAlbum(id);
  const photos = await listAlbumPhotos(id);
  const stats = await getScanStats(id);

  return NextResponse.json({
    album: {
      id: album.id,
      title: album.title,
      createdAt: album.created_at,
    },
    photos,
    stats,
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (body.title) {
    await updateAlbumTitle(id, body.title);
  }

  return NextResponse.json({ success: true });
}