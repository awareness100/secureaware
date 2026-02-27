// ============================================================
//  test.js  — منطق الاختبار وحفظ النتائج في Supabase
// ============================================================
import { supabase } from './supabaseClient.js'

// ── بدء جلسة اختبار جديدة ──────────────────────────────────
export async function startSession(userId, assessmentId, totalQuestions) {
  const { data, error } = await supabase
    .from('test_sessions')
    .insert({
      user_id: userId,
      assessment_id: assessmentId,
      total_questions: totalQuestions,
      total_correct: 0,
      total_wrong: 0,
      score_percent: 0
    })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── حفظ إجابة فورية ────────────────────────────────────────
export async function saveAnswer(sessionId, questionId, userId, selectedIdx, isCorrect) {
  const { error } = await supabase.from('test_answers').insert({
    session_id: sessionId,
    question_id: questionId,
    user_id: userId,
    selected_option_index: selectedIdx,
    is_correct: isCorrect
  })
  if (error) throw error
}

// ── إنهاء الجلسة وحفظ النتيجة النهائية ────────────────────
export async function finishSession(sessionId, correct, wrong, totalQ) {
  const score = Math.round((correct / totalQ) * 100)
  const { data, error } = await supabase
    .from('test_sessions')
    .update({
      total_correct: correct,
      total_wrong: wrong,
      score_percent: score,
      finished_at: new Date().toISOString()
    })
    .eq('id', sessionId)
    .select()
    .single()
  if (error) throw error
  return data
}

// ── جلب جلسات المستخدم ─────────────────────────────────────
export async function getUserSessions(userId) {
  const { data, error } = await supabase
    .from('test_sessions')
    .select('*, assessments(title)')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
  if (error) throw error
  return data
}

// ── جلب تفاصيل جلسة ────────────────────────────────────────
export async function getSessionDetails(sessionId) {
  const { data, error } = await supabase
    .from('test_answers')
    .select('*, questions(question_text, options, correct_option_index, correct_explanation, wrong_explanation)')
    .eq('session_id', sessionId)
  if (error) throw error
  return data
}

// ── إحصاءات عامة للأدمن ────────────────────────────────────
export async function getAdminStats() {
  const { data: sessions } = await supabase
    .from('test_sessions')
    .select('score_percent, assessment_id, user_id, assessments(title)')
    .not('finished_at', 'is', null)

  const { data: recentSessions } = await supabase
    .from('test_sessions')
    .select('*, profiles(full_name), assessments(title)')
    .not('finished_at', 'is', null)
    .order('finished_at', { ascending: false })
    .limit(20)

  // أكثر الأسئلة خطأً
  const { data: wrongAnswers } = await supabase
    .from('test_answers')
    .select('question_id, questions(question_text)')
    .eq('is_correct', false)

  return { sessions: sessions || [], recentSessions: recentSessions || [], wrongAnswers: wrongAnswers || [] }
}
