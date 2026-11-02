import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";

/*
  بيانات تجريبية: استبدليها ببيانات التحليل الحقيقية (من الـ API أو من الـ state)
  بنفس الشكل، والصفحة تتحدث لحالها.
*/
const RESULT = {
  career: 'Data Science',
  similarity: 87,
  description:
    'Closest to professional Data Scientist profiles, especially in Python and machine learning.',
  skills: [
    { name: 'Tableau', priority: 'high' },
    { name: 'Statistics', priority: 'high' },
    { name: 'SQL', priority: 'medium' },
  ],
  nextStep: { title: 'Tableau Fundamentals', meta: 'Course · Coursera' },
};

/* ===== دائرة نسبة التشابه ===== */
function SimilarityRing({ value }) {
  const [shown, setShown] = useState(0);

  // يبدأ من 0 ويتحرك للنسبة الحقيقية
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);

  const r = 77;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="relative h-[156px] w-[156px]">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#8b7cf6" strokeWidth="3.5" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="#22d3ee"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className={`${HEADING} text-[38px] font-bold leading-none`}>{value}%</span>
        <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.25em] text-cyan-100">
          Similarity
        </span>
      </div>
    </div>
  );
}

function BestMatchesPage() {
  const navigate = useNavigate();

  // الاسم الأول للمستخدم المسجّل (يتخزن من صفحة Login)
  const firstName = (localStorage.getItem('userName') || '').trim().split(/\s+/)[0];

  return (
    <div
      className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px] md:pt-[50px]`}
    >
      {/* ===== Header ===== */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-600">
            {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
          </p>
          <h1 className={`${HEADING} mt-2 text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}>
            Your career match
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/upload-cv')}
          className="shrink-0 rounded-full border border-slate-200 bg-white px-[28px] py-[13px] text-[14px] font-medium text-slate-900 shadow-sm transition hover:bg-slate-50"
        >
          Upload new CV
        </button>
      </div>

      {/* ===== Hero: recommended path ===== */}
      <section
        className="relative mt-7 overflow-hidden rounded-[28px] px-[28px] py-[36px] text-white shadow-[0_24px_60px_-20px_rgba(79,70,229,0.45)] md:px-[44px] md:py-[44px]"
        style={{
          background:
            'linear-gradient(115deg, #231a6b 0%, #4338ca 32%, #2563b8 58%, #0891b2 85%, #0e9ab8 100%)',
        }}
      >
        {/* decorative rings + similarity circle (desktop) */}
        <div className="pointer-events-none absolute left-[86.8%] top-1/2 hidden md:block">
          {[256, 376, 493].map((size) => (
            <div
              key={size}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"
              style={{ width: size, height: size }}
            />
          ))}
        </div>
        <div className="absolute left-[86.8%] top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block">
          <SimilarityRing value={RESULT.similarity} />
        </div>

        <div className="relative max-w-[520px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-cyan-300">
            Recommended path
          </p>
          <h2 className={`${HEADING} mt-3 text-[40px] font-bold leading-none tracking-tight md:text-[51px]`}>
            {RESULT.career}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/80">{RESULT.description}</p>

          {/* mobile similarity */}
          <span className="mt-5 inline-block rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-semibold md:hidden">
            {RESULT.similarity}% similarity
          </span>
        </div>
      </section>

      {/* ===== Cards ===== */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {/* Skills to develop */}
        <section className="min-h-[320px] rounded-[28px] border border-slate-200/70 bg-white px-[32px] pb-[24px] pt-[28px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
          <div className="flex items-baseline justify-between">
            <h2 className={`${HEADING} text-[24px] font-medium text-slate-900`}>Skills to develop</h2>
            <Link to="/missing-skills" className="text-[13px] font-medium text-indigo-600 hover:underline">
              View all
            </Link>
          </div>

          <ul className="mt-3">
            {RESULT.skills.map((skill, i) => (
              <li
                key={skill.name}
                className={`flex items-center justify-between py-[15px] ${
                  i < RESULT.skills.length - 1 ? 'border-b border-slate-200' : ''
                }`}
              >
                <span className="text-[16px] text-slate-900">{skill.name}</span>
                <span
                  className={`text-[11px] font-medium uppercase tracking-[0.2em] ${
                    skill.priority === 'high' ? 'text-teal-700' : 'text-slate-500'
                  }`}
                >
                  {skill.priority}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Your next step */}
        <section className="flex min-h-[320px] flex-col rounded-[28px] border border-cyan-100 bg-cyan-50/70 px-[32px] py-[28px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-teal-700">
            Your next step
          </p>
          <h2 className={`${HEADING} mt-3 text-[30px] font-medium leading-tight text-slate-900`}>
            {RESULT.nextStep.title}
          </h2>
          <p className="mt-3 text-[14px] text-slate-600">{RESULT.nextStep.meta}</p>

          <div className="mt-auto pt-10">
            <button
              type="button"
              onClick={() => navigate('/recommendations')}
              className="rounded-full bg-indigo-600 px-[28px] py-[13px] text-[14px] font-medium text-white transition hover:bg-indigo-700"
            >
              View learning plan
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default BestMatchesPage;