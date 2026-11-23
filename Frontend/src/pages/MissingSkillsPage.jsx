
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getResult } from '../services/analysis';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";

function formatSkill(name) {
  if (!name) return '';

  const names = {
    'spring boot': 'Spring Boot',
    git: 'Git',
    microservices: 'Microservices',
  };

  return names[name.toLowerCase()] ||
    name.replace(/\b\w/g, (char) => char.toUpperCase());
}

function percentage(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) return null;

  return `${Math.round(number * 100)}%`;
}

function MissingSkillsPage() {
  const navigate = useNavigate();

  const result = getResult();
  const analysis = result?.analysis;

  const career = analysis?.career || '';

  const skills = Array.isArray(analysis?.missing_skills)
    ? analysis.missing_skills
        .map((skill) => {
          if (typeof skill === 'string') {
            return { name: formatSkill(skill) };
          }

          return {
            name: formatSkill(
              skill?.item || skill?.skill || skill?.name
            ),
            confidence: skill?.confidence,
            prevalence: skill?.public_prevalence,
            basis: skill?.recommendation_basis,
          };
        })
        .filter((skill) => skill.name)
    : [];

  const confidenceValues = skills
    .map((skill) => Number(skill.confidence))
    .filter((value) => Number.isFinite(value));

  const averageConfidence = confidenceValues.length
    ? percentage(
        confidenceValues.reduce((a, b) => a + b, 0) /
        confidenceValues.length
      )
    : 'N/A';

  if (!analysis || !career) {
    return (
      <div
        className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px]`}
      >
        <h1
          className={`${HEADING} text-4xl font-bold text-slate-900`}
        >
          Missing skills
        </h1>

        <div className="mt-8 rounded-[28px] border border-slate-200 bg-white p-10 text-center">
          <h2
            className={`${HEADING} text-2xl font-semibold text-slate-900`}
          >
            No analysis results yet
          </h2>

          <p className="mt-3 text-slate-500">
            Upload your CV to discover your skill gaps.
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
            Skill gap analysis
          </p>

          <h1
            className={`${HEADING} mt-2 text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}
          >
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

      {/* Target career */}
      <section
        className="relative mt-7 overflow-hidden rounded-[28px] px-[28px] py-[32px] text-white shadow-[0_24px_60px_-20px_rgba(79,70,229,0.45)] md:px-[44px]"
        style={{
          background:
            'linear-gradient(115deg, #231a6b 0%, #4338ca 32%, #2563b8 58%, #0891b2 85%, #0e9ab8 100%)',
        }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-cyan-300">
          Target career
        </p>

        <h2
          className={`${HEADING} mt-3 text-[34px] font-bold leading-none tracking-tight md:text-[42px]`}
        >
          {career}
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/80">
          Your CV analysis identified {skills.length} skills
          to develop for this career path.
        </p>
      </section>

      {/* Statistics */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-[22px] border border-slate-200/70 bg-white px-5 py-5 text-center shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
          <p
            className={`${HEADING} text-[30px] font-bold text-slate-900`}
          >
            {skills.length}
          </p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">
            Missing skills
          </p>
        </div>

        <div className="rounded-[22px] border border-slate-200/70 bg-white px-5 py-5 text-center shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
          <p
            className={`${HEADING} text-[30px] font-bold text-slate-900`}
          >
            {averageConfidence}
          </p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">
            Avg. confidence
          </p>
        </div>

        <div className="rounded-[22px] border border-slate-200/70 bg-white px-5 py-5 text-center shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
          <p
            className={`${HEADING} text-[30px] font-bold text-slate-900`}
          >
            {Array.isArray(analysis.existing_skills)
              ? analysis.existing_skills.length
              : 0}
          </p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">
            Existing skills
          </p>
        </div>
      </div>

      {/* Skills list */}
      <section className="mt-6 rounded-[28px] border border-slate-200/70 bg-white px-[32px] pb-[16px] pt-[28px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
        <h2
          className={`${HEADING} text-[24px] font-medium text-slate-900`}
        >
          Skills to develop
        </h2>

        {skills.length === 0 ? (
          <p className="py-8 text-[15px] text-slate-600">
            No missing skills were identified in this analysis.
          </p>
        ) : (
          <ul className="mt-3">
            {skills.map((skill, i) => (
              <li
                key={`${skill.name}-${i}`}
                className={`flex items-center gap-4 py-[16px] ${
                  i < skills.length - 1
                    ? 'border-b border-slate-200'
                    : ''
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[13px] font-semibold text-indigo-600">
                  {i + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[16px] text-slate-900">
                    {skill.name}
                  </p>

                  {skill.basis && (
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      {skill.basis}
                    </p>
                  )}

                  {skill.prevalence != null && (
                    <p className="mt-1 text-[12px] text-slate-500">
                      Career prevalence: {percentage(skill.prevalence)}
                    </p>
                  )}
                </div>

                {skill.confidence != null && (
                  <span
                    className="shrink-0 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-medium text-teal-700"
                    title="Model confidence in identifying this skill gap"
                  >
                    {percentage(skill.confidence)} confidence
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default MissingSkillsPage;
