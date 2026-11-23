
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getResult } from '../services/analysis';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";

const TYPE_STYLE = {
  Course: 'bg-indigo-50 text-indigo-600',
  Certification: 'bg-cyan-50 text-teal-700',
  Project: 'bg-amber-50 text-amber-700',
  Resource: 'bg-slate-100 text-slate-600',
};

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function validLinks(value) {
  return asArray(value).filter(
    (link) =>
      link &&
      typeof link.url === 'string' &&
      /^https:\/\//i.test(link.url)
  );
}

function LearningLinks({ links, label = 'Explore learning options' }) {
  const availableLinks = validLinks(links);

  if (availableLinks.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 border-t border-slate-200 pt-4">
      <p className="mb-3 text-[12px] font-medium text-slate-500">
        {label}
      </p>

      <div className="flex flex-wrap gap-2">
        {availableLinks.map((link, index) => (
          <a
            key={`${link.platform}-${index}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-[12px] font-medium text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-100"
          >
            {link.platform || 'Learning platform'}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function RecommendationsPage() {
  const navigate = useNavigate();

  const saved = getResult();
  const career = saved?.analysis?.career || '';
  const data = saved?.recommendations || {};

  const roadmap = data.learning_roadmap || {};
  const phases = asArray(roadmap.phases);

  // Recommended courses and their learning links
  const courses = asArray(data.recommended_courses).map((course) => ({
    type: 'Course',
    title:
      typeof course === 'string'
        ? course
        : course?.course_name,
    provider:
      course && typeof course === 'object'
        ? course.platform
        : '',
    description:
      course && typeof course === 'object' && course.target_skill
        ? `Target skill: ${course.target_skill}`
        : '',
    learningLinks:
      course && typeof course === 'object'
        ? asArray(course.learning_links)
        : [],
  }));

  // Certifications and official links
  const certifications = asArray(data.suggested_certifications).map(
    (cert) => {
      const title =
        typeof cert === 'string'
          ? cert
          : cert?.name || cert?.title;

      const officialLink = asArray(data.certification_links).find(
        (link) => link?.name === title
      );

      return {
        type: 'Certification',
        title,
        learningLinks: officialLink
          ? [
              {
                platform:
                  officialLink.provider || 'Official certification',
                url: officialLink.url,
                type: 'official',
              },
            ]
          : [],
      };
    }
  );

  // Practical projects
  const projects = asArray(data.practical_projects).map((project) => ({
    type: 'Project',
    title: project?.project_name,
    description: project?.description,
    provider: asArray(project?.skills_practiced).join(' · '),
  }));

  // Learning resources
  const resources = asArray(data.learning_resources).map((resource) => ({
    type: 'Resource',
    title: resource?.resource,
    provider: resource?.platform,
  }));

  const recommendations = [
    ...courses,
    ...certifications,
    ...projects,
    ...resources,
  ].filter((rec) => rec.title);

  if (!saved || !career) {
    return (
      <div
        className={`${BODY} mx-auto w-full max-w-[992px] px-6 pb-10 pt-12 md:px-[54px]`}
      >
        <h1
          className={`${HEADING} text-4xl font-bold text-slate-900`}
        >
          Your learning plan
        </h1>

        <div className="mt-8 rounded-[28px] border border-slate-200 bg-white p-10 text-center">
          <h2
            className={`${HEADING} text-2xl font-semibold text-slate-900`}
          >
            No recommendations yet
          </h2>

          <p className="mt-3 text-slate-500">
            Upload your CV to generate your personalized learning plan.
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
            Recommendations
          </p>

          <h1
            className={`${HEADING} mt-2 text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}
          >
            Your learning plan
          </h1>

          <p className="mt-2 text-[15px] text-slate-600">
            A step by step path to become a{' '}
            <span className="font-semibold text-slate-900">
              {career}
            </span>.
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

      {/* Personalized Learning Roadmap */}
      {phases.length > 0 && (
        <section className="mt-7 rounded-[28px] border border-indigo-100 bg-white px-[28px] py-[28px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)]">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-indigo-600">
            Personalized roadmap
          </p>

          <h2
            className={`${HEADING} mt-3 text-[25px] font-semibold text-slate-900`}
          >
            {roadmap.total_estimated_duration || 'Learning roadmap'}
          </h2>

          {roadmap.duration_note && (
            <p className="mt-2 text-[13px] text-slate-500">
              {roadmap.duration_note}
            </p>
          )}

          <div className="mt-6 space-y-5">
            {phases.map((phase, i) => (
              <div
                key={i}
                className="rounded-[20px] border border-slate-200 bg-slate-50/60 px-5 py-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3
                    className={`${HEADING} text-[18px] font-semibold text-slate-900`}
                  >
                    Phase {phase.phase || i + 1}: {phase.focus}
                  </h3>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-[12px] font-medium text-indigo-600">
                    {phase.estimated_duration}
                  </span>
                </div>

                <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] text-slate-600">
                  {asArray(phase.activities).map((activity, j) => (
                    <li key={j}>{activity}</li>
                  ))}
                </ul>

                {/* Learning links for this roadmap phase */}
                <LearningLinks
                  links={phase.learning_links}
                  label="Learning resources for this phase"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Courses, certifications, projects and resources */}
      <h2
        className={`${HEADING} mt-10 text-[25px] font-semibold text-slate-900`}
      >
        Recommended learning resources
      </h2>

      {recommendations.length === 0 ? (
        <section className="mt-5 rounded-[28px] border border-slate-200 bg-white px-8 py-10">
          <p className="text-slate-600">
            No learning resources are available yet.
          </p>
        </section>
      ) : (
        <ol className="relative mt-8 space-y-5 border-l-2 border-dashed border-indigo-200 pl-8 md:ml-4">
          {recommendations.map((rec, i) => (
            <li key={`${rec.title}-${i}`} className="relative">
              <span className="absolute -left-[49px] top-6 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-[13px] font-semibold text-white shadow">
                {i + 1}
              </span>

              <div
                className={`rounded-[28px] border px-[28px] py-[24px] shadow-[0_12px_40px_-24px_rgba(99,102,241,0.25)] ${
                  i === 0
                    ? 'border-cyan-100 bg-cyan-50/70'
                    : 'border-slate-200/70 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] ${
                      TYPE_STYLE[rec.type] || TYPE_STYLE.Resource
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

                <h3
                  className={`${HEADING} mt-3 text-[22px] font-medium leading-tight text-slate-900`}
                >
                  {rec.title}
                </h3>

                {rec.provider && (
                  <p className="mt-1 text-[14px] text-slate-500">
                    {rec.provider}
                  </p>
                )}

                {rec.description && (
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-600">
                    {rec.description}
                  </p>
                )}

                {/* Course and certification links */}
                <LearningLinks
                  links={rec.learningLinks}
                  label={
                    rec.type === 'Certification'
                      ? 'Official certification'
                      : 'Explore learning options'
                  }
                />
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* Career guidance */}
      {asArray(data.career_recommendations).length > 0 && (
        <section className="mt-10 rounded-[28px] border border-slate-200 bg-white px-[28px] py-[28px]">
          <h2
            className={`${HEADING} text-[24px] font-semibold text-slate-900`}
          >
            Career guidance
          </h2>

          <ul className="mt-5 list-disc space-y-3 pl-5 text-[14px] leading-relaxed text-slate-600">
            {data.career_recommendations.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default RecommendationsPage;
