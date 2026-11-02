/*
  تحليل الـ CV عبر الـ backend.

  - رابط السيرفر: ضيفي في ملف .env بجذر المشروع (وأعيدي تشغيل npm run dev):
        VITE_API_URL=http://localhost:8000
  - الـ endpoint هنا POST /analyze-cv (مؤقت: غيّريه حسب Swagger في /docs)
  - الرد المتوقع (عدّليه لما نشوف الرد الحقيقي):
      {
        "career": "Data Science",
        "similarity": 87,
        "description": "Closest to ...",
        "skills": [{ "name": "Tableau", "priority": "high" }],
        "nextStep": { "title": "Tableau Fundamentals", "meta": "Course · Coursera" }
      }
*/

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const RESULT_KEY = 'analysisResult';

export async function analyzeCV(file) {
  const body = new FormData();
  body.append('file', file);

  let res;
  try {
    res = await fetch(`${API_URL}/analyze-cv`, { method: 'POST', body });
  } catch {
    throw new Error('Cannot reach the server. Please try again.');
  }

  if (!res.ok) {
    let message = 'Something went wrong while analyzing your CV.';
    try {
      const data = await res.json();
      // FastAPI يرجّع رسالة الخطأ في الحقل detail
      if (typeof data.detail === 'string') message = data.detail;
    } catch {
      /* نترك الرسالة الافتراضية */
    }
    throw new Error(message);
  }

  return res.json();
}

export function saveResult(data) {
  localStorage.setItem(RESULT_KEY, JSON.stringify(data));
}

export function getResult() {
  try {
    return JSON.parse(localStorage.getItem(RESULT_KEY));
  } catch {
    return null;
  }
}