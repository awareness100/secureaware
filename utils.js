// ============================================================
//  utils.js  — أدوات مشتركة
// ============================================================

// ── Toast notifications ─────────────────────────────────────
export function toast(msg, type = 'success') {
  const container = document.getElementById('toasts')
  if (!container) return
  const el = document.createElement('div')
  el.className = `toast ${type}`
  el.innerHTML = `<span>${type === 'success' ? '✓' : '✗'}</span><span>${msg}</span>`
  container.appendChild(el)
  setTimeout(() => el.remove(), 3500)
}

// ── تنسيق التاريخ بالعربية ──────────────────────────────────
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('ar-SA', {
    year: 'numeric', month: 'short', day: 'numeric'
  })
}

// ── تنسيق الوقت المنقضي ─────────────────────────────────────
export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// ── حساب الأرقام العربية ────────────────────────────────────
export function toArabicNums(n) {
  return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])
}

// ── حفظ في localStorage ─────────────────────────────────────
export function saveLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch(_) {}
}

export function loadLocal(key, fallback = null) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch(_) { return fallback }
}

// ── تصدير CSV ────────────────────────────────────────────────
export function downloadCSV(rows, filename = 'report.csv') {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

// ── Debounce ─────────────────────────────────────────────────
export function debounce(fn, delay = 300) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

// ── Shuffle array (لترتيب الأسئلة عشوائياً) ─────────────────
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
