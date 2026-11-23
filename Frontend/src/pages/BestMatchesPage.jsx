
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getResult } from '../services/analysis';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";

function asObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {};
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getSkillName(skill) {
  if (typeof skill === 'string') return skill;

  if (skill && typeof skill === 'object') {
    return skill.item || skill.skill || skill.name || '';
  }

  return '';
}

function getSimilarity(analysis) {
  // Show only an explicitly provided similarity score.
  // weighted_agreement is NOT cosine similarity.
  const profiles = asArray(analysis.similar_profiles);
  const firstProfile = asObject(profiles[0]);

  const raw =
    firstProfile.cosine_similarity ??
    firstProfile.similarity_score ??
    firstProfile.similarity;

  if (raw === undefined || raw === null || raw === '') {
    return null;
  }

  const number = Number(raw);

  if (!Number.isFinite(number)) return null;

  // Accept either 0–1 or 0–100 scales.
  if (number >= 0 && number <= 1) {
    return Math.round(number * 100);
  }

  if (number > 1 && number <= 100) {
    return Math.round(number);
  }

  return null;
}

function getNextCourse(recommendations) {
  const courses = asArray(recommendations.recommended_courses);
  const first = courses[0];

  if (typeof first === 'string') {
    return {
      title: first,
      meta: 'Recommended course',
    };
  }

  if (first && typeof first === 'object') {
    return {
      title: first.course_name || first.title || 'Learning course',
      meta: [
        first.target_skill,
        first.platform,
      ].filter(Boolean).join(' · ') || 'Recommended course',
    };
  }

  return {
    title: 'Explore your learning plan',
    meta: 'Personalized recommendations',
  };
}

function SimilarityRing({ value }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);

  const r = 77;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="relative h-[156px] w-[156px]">
      <svg
        viewBox="0 0 160 160"
        className="h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="#8b7cf6"
          strokeWidth="3.5"
        />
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
          style={{
            transition: 'stroke-dashoffset 1s ease-out',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className={`${HEADING} text-[38px] font-bold leading-none`}>
          {value}%
        </span>
        <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.25em] text-cyan-100">
          Similarity
        </span>
      </div>
    </div>
  );
}

function BestMatchesPage() {
  const navigate = useNavigate();

  const saved = getResult();

  const analysis = asObject(saved?.analysis);
  const recommendations = asObject(saved?.recommendations);

  const firstName = (
    localStorage.getItem('userName') || ''
  ).trim().split(/\s+/)[0];

  const career =
    typeof analysis.career === 'string'
      ? analysis.career
      : '';

  const similarity = getSimilarity(analysis);

  const skills = asArray(analysis.missing_skills)
    .map(getSkillName)
    .filter(Boolean)
    .slice(0, 3);

  const nextStep = getNextCourse(recommendations);

  const description =
    typeof recommendations.career_summary === 'string' &&
    recommendations.career_summary.trim()
      ? recommendations.career_summary
      : `Your CV analysis identified ${career} as your recommended career path.`;

  // No mock results if the user has not completed analysis.
  if (!saved || !career) {
    return (
      <div
        className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px]`}
      >
        <h1 className={`${HEADING} text-4xl font-bold text-slate-900`}>
          Your career match
        </h1>

        <div className="mt-8 rounded-[28px] border border-slate-200 bg-white p-10 text-center">
          <h2 className={`${HEADING} text-2xl font-semibold text-slate-900`}>
            No analysis results yet
          </h2>

          <p className="mt-3 text-slate-500">
            Upload your CV to discover your recommended career path.
          </p>

          <button
            type="button"
            onClick={() => navigate('/upload-cv')}
            className="mt-6 rounded-full bg-indigo-600 px-8 py-3 text-white hover:bg-indigo-700"
          >
            Upload your CV
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px] md:pt-[50px]`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-600">
            {firstName
              ? `Welcome back, ${firstName}`
              : 'Welcome back'}
          </p>

          <h1
            className={`${HEADING} mt-2 text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}
          >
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

      {/* Recommended career path */}
      <section
        className="relative mt-7 overflow-hidden rounded-[28px] px-[28px] py-[36px] text-white shadow-[0_24px_60px_-20px_rgba(79,70,229,0.45)] md:px-[44px] md:py-[44px]"
        style={{
          background:
            'linear-gradient(115deg, #231a6b 0%, #4338ca 32%, #2563b8 58%, #0891b2 85%, #0e9ab8 100%)',
        }}
      >
        <div className="pointer-events-none absolute left-[86.8%] top-1/2 hidden md:block">
          {[256, 376, 493].map((size) => (
            <div
              key={size}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"
              style={{ width: size, height: size }}
            />
          ))}
        </div>

        {similarity !== null && (
          <div className="absolute left-[86.8%] top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block">
            <SimilarityRing value={similarity} />
          </div>
        )}

        <div className="relative max-w-[520px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-cyan-300">
            Recommended path
          </p>

          <h2
            className={`${HEADING} mt-3 text-[40px] font-bold leading-none tracking-tight md:text-[51px]`}
          >
            {career}
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-white/80">
            {description}
          </p>

          {similarity !== null && (
            <span className="mt-5 inline-block rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-semibold md:hidden">
              {similarity}% similarity
            </span>
          )}

          {similarity === null && (
            <p className="mt-4 text-[12px] text-cyan-100">
              Similarity score unavailable
            </p>
          )}
        </div>
      </section>

      {/* Cards */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">

        {/* Skills to develop */}
        <section className="min-h-[320px] rounded-[28px] border border-slate-200/70 bg-white px-[32px] pb-[24px] pt-[28px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
          <div className="flex items-baseline justify-between">
            <h2
              className={`${HEADING} text-[24px] font-medium text-slate-900`}
            >
              Skills to develop
            </h2>

            <Link
              to="/missing-skills"
              className="text-[13px] font-medium text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {skills.length > 0 ? (
            <ul className="mt-3">
              {skills.map((skill, i) => (
                <li
                  key={`${skill}-${i}`}
                  className={`flex items-center justify-between py-[15px] ${
                    i < skills.length - 1
                      ? 'border-b border-slate-200'
                      : ''
                  }`}
                >
                  <span className="text-[16px] text-slate-900">
                    {skill}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-[15px] text-slate-500">
              No missing skills were identified in this analysis.
            </p>
          )}
        </section>

        {/* Your next step */}
        <section className="flex min-h-[320px] flex-col rounded-[28px] border border-cyan-100 bg-cyan-50/70 px-[32px] py-[28px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-teal-700">
            Your next step
          </p>

          <h2
            className={`${HEADING} mt-3 text-[30px] font-medium leading-tight text-slate-900`}
          >
            {nextStep.title}
          </h2>

          <p className="mt-3 text-[14px] text-slate-600">
            {nextStep.meta}
          </p>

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
