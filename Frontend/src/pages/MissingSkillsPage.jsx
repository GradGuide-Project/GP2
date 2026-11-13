import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCareerData } from '../services/careerData';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";

const BADGE = {
  high: 'border-teal-200 bg-teal-50 text-teal-700',
  medium: 'border-indigo-200 bg-indigo-50 text-indigo-600',
  low: 'border-slate-200 bg-slate-50 text-slate-500',
};

const HINT = {
  high: 'Essential for this career. Focus on it first.',
  medium: 'Important. Learn it after the essentials.',
  low: 'Nice to have. It will make your profile stand out.',
};

function MissingSkillsPage() {
  const navigate = useNavigate();
  const data = getCareerData();

  const counts = { high: 0, medium: 0, low: 0 };
  data.skills.forEach((s) => {
    counts[s.priority] += 1;
  });

  return (
    <div className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px] md:pt-[50px]`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-600">
            Skill gap analysis
          </p>
          <h1 className={`${HEADING} mt-2 text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}>
            Missing skills
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/recommendations')}
          className="shrink-0 rounded-full bg-indigo-600 px-[28px] py-[13px] text-[14px] font-medium text-white transition hover:bg-indigo-700"
        >
          View learning plan
        </button>
      </div>

      {data.isDemo && (
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
          Showing sample results.{' '}
          <Link to="/upload-cv" className="font-medium underline">
            Upload your CV
          </Link>{' '}
          to see your own skill gap.
        </p>
      )}

      <section
        className="relative mt-7 overflow-hidden rounded-[28px] px-[28px] py-[32px] text-white shadow-[0_24px_60px_-20px_rgba(79,70,229,0.45)] md:px-[44px]"
        style={{
          background:
            'linear-gradient(115deg, #231a6b 0%, #4338ca 32%, #2563b8 58%, #0891b2 85%, #0e9ab8 100%)',
        }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-cyan-300">Target career</p>
        <h2 className={`${HEADING} mt-3 text-[34px] font-bold leading-none tracking-tight md:text-[42px]`}>
          {data.career}
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-white/80">
          You match <span className="font-semibold text-white">{data.similarity}%</span> of this role today.
          Developing the {data.skills.length} skills below will bring you closer.
        </p>
      </section>

      <div className="mt-6 grid grid-cols-3 gap-4">
        {['high', 'medium', 'low'].map((p) => (
          <div
            key={p}
            className="rounded-[22px] border border-slate-200/70 bg-white px-5 py-5 text-center shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]"
          >
            <p className={`${HEADING} text-[30px] font-bold text-slate-900`}>{counts[p]}</p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">{p} priority</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-[28px] border border-slate-200/70 bg-white px-[32px] pb-[16px] pt-[28px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
        <h2 className={`${HEADING} text-[24px] font-medium text-slate-900`}>Skills to develop</h2>

        {data.skills.length === 0 ? (
          <p className="py-8 text-[15px] text-slate-600">
            Great news! You already have all the key skills for this career.
          </p>
        ) : (
          <ul className="mt-3">
            {data.skills.map((skill, i) => (
              <li
                key={skill.name}
                className={`flex items-center gap-4 py-[16px] ${
                  i < data.skills.length - 1 ? 'border-b border-slate-200' : ''
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[13px] font-semibold text-indigo-600">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] text-slate-900">{skill.name}</p>
                  <p className="mt-0.5 text-[13px] text-slate-500">{HINT[skill.priority]}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] ${BADGE[skill.priority]}`}
                >
                  {skill.priority}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default MissingSkillsPage;