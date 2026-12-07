import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Album {
  id: string;
  title: string;
  created_at: string;
}

export interface ScanRecord {
  id?: number;
  album_id: string;
  country?: string | null;
  city?: string | null;
  region?: string | null;
  created_at?: string;
}