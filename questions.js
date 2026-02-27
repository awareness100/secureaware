// ============================================================
//  questions.js  — بنك الأسئلة مع Supabase
// ============================================================
import { supabase } from './supabaseClient.js'

// ── جلب أسئلة قياس معين ────────────────────────────────────
export async function getQuestions(assessmentId) {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('assessment_id', assessmentId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

// ── جلب جميع الأسئلة (للأدمن) ─────────────────────────────
export async function getAllQuestions() {
  const { data, error } = await supabase
    .from('questions')
    .select('*, assessments(title)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// ── إضافة سؤال جديد ────────────────────────────────────────
export async function createQuestion(payload) {
  const { data, error } = await supabase
    .from('questions')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── تحديث سؤال ─────────────────────────────────────────────
export async function updateQuestion(id, payload) {
  const { data, error } = await supabase
    .from('questions')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── حذف سؤال ───────────────────────────────────────────────
export async function deleteQuestion(id) {
  const { error } = await supabase.from('questions').delete().eq('id', id)
  if (error) throw error
}
