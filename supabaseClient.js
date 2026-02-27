// ============================================================
//  supabaseClient.js  — إعداد Supabase المركزي
// ============================================================
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL     = 'https://ialilbqbkuowsoqgnkgz.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlhbGlsYnFia3Vvd3NvcWdua2d6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM1NjEsImV4cCI6MjA4Nzc5OTU2MX0.TyXggr0mnR7D95NMe2QCt2yjHLaN2BF-_oHrUmDYQTE'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
