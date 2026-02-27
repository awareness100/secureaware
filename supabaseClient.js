// ============================================================
//  supabaseClient.js
//  ⚠️ حدّث القيمتين أدناه بمعلوماتك
// ============================================================

// ─── من أين تأخذ القيم؟ ──────────────────────────────────
//
//  SUPABASE_URL:
//  الصورة الخامسة (Data API) → قيمة "API URL"
//  مثال: https://ialilbqbkuowsoqgnkgz.supabase.co
//
//  SUPABASE_ANON_KEY:
//  الصورة الرابعة → تبويب "Legacy anon, service_role API keys"
//  السطر الأول: anon public → انسخ القيمة الطويلة (تبدأ بـ eyJ...)
//  مثال: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
//
// ─────────────────────────────────────────────────────────

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL      = 'https://ialilbqbkuowsoqgnkgz.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlhbGlsYnFia3Vvd3NvcWdua2d6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM4MTIsImV4cCI6MjA4Nzc5OTgxMn0.REPLACE_WITH_YOUR_FULL_KEY'

// ⚠️ السطر أعلاه: استبدل الجزء الأخير بالمفتاح الكامل من Supabase

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
