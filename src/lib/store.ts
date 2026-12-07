import { supabase, Album } from "./supabase";

export async function getOrCreateAlbum(
  id: string,
  title = "我的相册"
): Promise<Album> {
  const { data: existing } = await supabase
    .from("albums")
    .select("*")
    .eq("id", id)
    .single();

  if (existing) {
    return existing as Album;
  }

  const { data, error } = await supabase
    .from("albums")
    .insert({ id, title })
    .select()
    .single();

  if (error) {
    console.error("创建相册失败:", error);
    return { id, title, created_at: new Date().toISOString() };
  }

  return data as Album;
}

export async function updateAlbumTitle(id: string, title: string) {
  const { error } = await supabase
    .from("albums")
    .update({ title })
    .eq("id", id);

  if (error) {
    console.error("更新标题失败:", error);
  }
}

export async function recordScan(
  albumId: string,
  geo: { country?: string; city?: string; region?: string }
) {
  await getOrCreateAlbum(albumId);

  const { error } = await supabase.from("scans").insert({
    album_id: albumId,
    country: geo.country || null,
    city: geo.city || null,
    region: geo.region || null,
  });

  if (error) {
    console.error("记录扫描失败:", error);
  }
}

export async function getScanStats(albumId: string) {
  const { data: scans, error } = await supabase
    .from("scans")
    .select("country, city, region, created_at")
    .eq("album_id", albumId)
    .order("created_at", { ascending: false });

  if (error || !scans) {
    console.error("获取统计失败:", error);
    return { total: 0, byCountry: {}, byCity: {}, recent: [] };
  }

  const byCountry: Record<string, number> = {};
  const byCity: Record<string, number> = {};

  for (const scan of scans) {
    const country = scan.country || "未知";
    const city = scan.city || scan.region || "未知";
    byCountry[country] = (byCountry[country] || 0) + 1;
    byCity[city] = (byCity[city] || 0) + 1;
  }

  return {
    total: scans.length,
    byCountry,
    byCity,
    recent: scans.slice(0, 20),
  };
}