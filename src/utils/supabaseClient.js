import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL or Key missing in .env file!");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Debugging helper: Bucket check karne ke liye
export const checkBucket = async () => {
  const { data, error } = await supabase.storage.getBucket('courses');
  if (error) {
    console.error("Bucket Error Details:", error.message);
    return false;
  }
  console.log("Bucket found successfully:", data);
  return true;
};