// ============================================================
//  reports.js  — التقارير والرسوم البيانية
// ============================================================
import { downloadCSV } from './utils.js'

// ── رسم توزيع الدرجات ──────────────────────────────────────
export function renderScoreDistChart(canvasId, sessions) {
  const ctx = document.getElementById(canvasId)
  if (!ctx) return

  const buckets = [0, 0, 0, 0, 0] // 0-20, 21-40, 41-60, 61-80, 81-100
  sessions.forEach(s => {
    const pct = s.score_percent || 0
    buckets[Math.min(4, Math.floor(pct / 20))]++
  })

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['0–20%', '21–40%', '41–60%', '61–80%', '81–100%'],
      datasets: [{
        label: 'عدد المشاركين',
        data: buckets,
        backgroundColor: [
          'rgba(244,63,94,0.6)', 'rgba(244,63,94,0.4)',
          'rgba(251,191,36,0.5)', 'rgba(16,185,129,0.4)', 'rgba(0,212,170,0.6)'
        ],
        borderRadius: 6,
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(30,58,95,0.5)' } },
        y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(30,58,95,0.5)' } }
      }
    }
  })
}

// ── رسم Radar لأداء القياسات ────────────────────────────────
export function renderRadarChart(canvasId, sessions, assessments) {
  const ctx = document.getElementById(canvasId)
  if (!ctx) return

  const labels = []
  const avgs = []
  assessments.forEach(a => {
    const related = sessions.filter(s => s.assessment_id === a.id)
    if (!related.length) return
    const avg = related.reduce((sum, s) => sum + (s.score_percent || 0), 0) / related.length
    labels.push(a.title.substring(0, 15))
    avgs.push(Math.round(avg))
  })

  if (!labels.length) return

  new Chart(ctx, {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        label: 'متوسط الأداء %',
        data: avgs,
        borderColor: 'rgba(0,212,170,0.8)',
        backgroundColor: 'rgba(0,212,170,0.1)',
        pointBackgroundColor: 'rgba(0,212,170,1)',
      }]
    },
    options: {
      plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: {
        r: {
          ticks: { color: '#64748b', backdropColor: 'transparent' },
          grid: { color: 'rgba(30,58,95,0.7)' },
          pointLabels: { color: '#94a3b8', font: { family: 'IBM Plex Sans Arabic' } },
          suggestedMin: 0, suggestedMax: 100
        }
      }
    }
  })
}

// ── تصدير تقرير CSV ─────────────────────────────────────────
export function exportSessionsCSV(sessions) {
  const rows = [['المشارك', 'القياس', 'النتيجة %', 'صحيح', 'خطأ', 'التاريخ']]
  sessions.forEach(s => {
    rows.push([
      s.profiles?.full_name || s.user_id?.substring(0, 8),
      s.assessments?.title || '—',
      s.score_percent || 0,
      s.total_correct || 0,
      s.total_wrong || 0,
      s.finished_at ? new Date(s.finished_at).toLocaleDateString('ar-SA') : '—'
    ])
  })
  downloadCSV(rows, `تقرير_الجلسات_${new Date().toISOString().split('T')[0]}.csv`)
}

// ── حساب أكثر الأسئلة خطأً ─────────────────────────────────
export function calcHardQuestions(wrongAnswers) {
  const counts = {}
  wrongAnswers.forEach(a => {
    const key = a.question_id
    if (!counts[key]) counts[key] = { count: 0, text: a.questions?.question_text || key }
    counts[key].count++
  })
  return Object.values(counts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
}
