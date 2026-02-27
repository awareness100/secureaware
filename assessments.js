// ============================================================
//  assessments.js  — إدارة القياسات مع Supabase
// ============================================================
import { supabase } from './supabaseClient.js'

// ── جلب جميع القياسات (منشورة للمستخدمين، الكل للأدمن) ────
export async function getAssessments(role = 'user') {
  let query = supabase.from('assessments').select('*').order('created_at', { ascending: false })
  if (role !== 'admin') query = query.eq('status', 'published')
  const { data, error } = await query
  if (error) throw error
  return data
}

// ── جلب قياس واحد مع أسئلته ───────────────────────────────
export async function getAssessmentWithQuestions(id) {
  const { data: assessment, error: ae } = await supabase
    .from('assessments').select('*').eq('id', id).single()
  if (ae) throw ae

  const { data: questions, error: qe } = await supabase
    .from('questions').select('*').eq('assessment_id', id)
  if (qe) throw qe

  return { ...assessment, questions: questions || [] }
}

// ── إنشاء قياس جديد (أدمن فقط) ────────────────────────────
export async function createAssessment(payload) {
  const { data, error } = await supabase
    .from('assessments')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── تحديث قياس ─────────────────────────────────────────────
export async function updateAssessment(id, payload) {
  const { data, error } = await supabase
    .from('assessments')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── حذف قياس ───────────────────────────────────────────────
export async function deleteAssessment(id) {
  const { error } = await supabase.from('assessments').delete().eq('id', id)
  if (error) throw error
}
