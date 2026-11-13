import { getResult } from './analysis';

const DEMO = {
  career: 'Data Science',
  similarity: 87,
  skills: [
    { name: 'Tableau', priority: 'high' },
    { name: 'Statistics', priority: 'high' },
    { name: 'SQL', priority: 'medium' },
  ],
  recommendations: [
    {
      type: 'Course',
      title: 'Tableau Fundamentals',
      provider: 'Coursera',
      description: 'High priority skill for Data Science. Learn to build dashboards and visual stories from data.',
      url: 'https://www.coursera.org/search?query=Tableau',
    },
    {
      type: 'Course',
      title: 'Statistics for Data Science',
      provider: 'Coursera',
      description: 'High priority skill for Data Science. Build a strong base in probability and statistical thinking.',
      url: 'https://www.coursera.org/search?query=Statistics',
    },
    {
      type: 'Course',
      title: 'SQL Tutorial',
      provider: 'W3Schools',
      description: 'Medium priority skill for Data Science. Query and prepare data from databases.',
      url: 'https://www.w3schools.com/sql/',
    },
    {
      type: 'Project',
      title: 'Build a Data Science portfolio project using Tableau and Statistics',
      provider: 'GitHub',
      description: 'Apply the new skills in a real project and add it to your CV.',
      url: null,
    },
  ],
};

function skillName(s) {
  return typeof s === 'string' ? s : s.skill_name || s.name;
}

export function getCareerData() {
  const r = getResult();

  if (r && Array.isArray(r.skill_gaps)) {
    const total = r.skill_gaps.length;
    return {
      career: r.best_match?.career || 'Your career',
      similarity: Math.round(r.best_match?.percentage || 0),
      skills: r.skill_gaps.map((s, i) => ({
        name: skillName(s),
        priority: i < Math.ceil(total / 3) ? 'high' : i < Math.ceil((2 * total) / 3) ? 'medium' : 'low',
      })),
      recommendations: (r.recommendations || []).map((rec) => ({
        type: rec.type,
        title: rec.title,
        provider: rec.provider_platform,
        description: rec.description,
        url: rec.url,
      })),
      isDemo: false,
    };
  }

  return { ...DEMO, isDemo: true };
}