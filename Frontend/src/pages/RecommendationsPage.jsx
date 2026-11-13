import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCareerData } from '../services/careerData';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";

const TYPE_STYLE = {
  Course: 'bg-indigo-50 text-indigo-600',
  Certification: 'bg-cyan-50 text-teal-700',
  Project: 'bg-amber-50 text-amber-700',
  Training: 'bg-slate-100 text-slate-600',
};

function RecommendationsPage() {
  const navigate = useNavigate();
  const data = getCareerData();
  const recs = data.recommendations;

  return (
    <div className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px] md:pt-[50px]`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-600">
            Recommendations
          </p>
          <h1 className={`${HEADING} mt-2 text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}>
            Your learning plan
          </h1>
          <p className="mt-2 text-[15px] text-slate-600">
            A step by step path to become a{' '}
            <span className="font-semibold text-slate-900">{data.career}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/missing-skills')}
          className="shrink-0 rounded-full border border-slate-200 bg-white px-[28px] py-[13px] text-[14px] font-medium text-slate-900 shadow-sm transition hover:bg-slate-50"
        >
          Missing skills
        </button>
      </div>

      {data.isDemo && (
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
          Showing sample results.{' '}
          <Link to="/upload-cv" className="font-medium underline">
            Upload your CV
          </Link>{' '}
          to get your own learning plan.
        </p>
      )}

      {recs.length === 0 ? (
        <section className="mt-7 rounded-[28px] border border-slate-200/70 bg-white px-[32px] py-[40px] text-center">
          <p className="text-[15px] text-slate-600">No recommendations yet. Upload your CV to get started.</p>
        </section>
      ) : (
        <ol className="relative mt-8 space-y-5 border-l-2 border-dashed border-indigo-200 pl-8 md:ml-4">
          {recs.map((rec, i) => (
            <li key={`${rec.title}-${i}`} className="relative">
              <span className="absolute -left-[49px] top-6 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-[13px] font-semibold text-white shadow">
                {i + 1}
              </span>

              <div
                className={`rounded-[28px] border px-[28px] py-[24px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)] ${
                  i === 0 ? 'border-cyan-100 bg-cyan-50/70' : 'border-slate-200/70 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] ${
                      TYPE_STYLE[rec.type] || TYPE_STYLE.Training
                    }`}
                  >
                    {rec.type}
                  </span>
                  {i === 0 && (
                    <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-teal-700">
                      Start here
                    </span>
                  )}
                </div>

                <h2 className={`${HEADING} mt-3 text-[22px] font-medium leading-tight text-slate-900`}>
                  {rec.title}
                </h2>
                {rec.provider && <p className="mt-1 text-[14px] text-slate-500">{rec.provider}</p>}
                {rec.description && (
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-600">{rec.description}</p>
                )}

                {rec.url && (
                  <a
                    href={rec.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-block rounded-full bg-indigo-600 px-[22px] py-[10px] text-[13px] font-medium text-white transition hover:bg-indigo-700"
                  >
                    Open resource
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default RecommendationsPage;