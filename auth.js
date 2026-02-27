// ============================================================
//  auth.js  — المصادقة عبر Supabase OTP
// ============================================================
import { supabase } from './supabaseClient.js'

// ── إرسال OTP ──────────────────────────────────────────────
export async function sendOTP(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true }
  })
  if (error) throw error
}

// ── التحقق من OTP ──────────────────────────────────────────
export async function verifyOTP(email, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email'
  })
  if (error) throw error
  // ننشئ/نحدث الـ profile تلقائياً عند أول تسجيل دخول
  await ensureProfile(data.user)
  return data.user
}

// ── جلب المستخدم الحالي ────────────────────────────────────
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// ── جلب دور المستخدم من profiles ──────────────────────────
export async function getUserRole(userId) {
  const { data } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('user_id', userId)
    .single()
  return data
}

// ── إنشاء profile إن لم يكن موجودًا ────────────────────────
async function ensureProfile(user) {
  if (!user) return
  const { data } = await supabase
    .from('profiles')
    .select('user_id')
    .eq('user_id', user.id)
    .single()
  if (!data) {
    await supabase.from('profiles').insert({
      user_id: user.id,
      role: 'user',
      full_name: user.email.split('@')[0]
    })
  }
}

// ── تسجيل الخروج ───────────────────────────────────────────
export async function signOut() {
  await supabase.auth.signOut()
  window.location.href = '/pages/auth.html'
}

// ── مراقبة حالة الجلسة ─────────────────────────────────────
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback)
}
