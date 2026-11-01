import React from 'react';

function BestMatchesPage() {
  // بيانات مبدئية لعرض أفضل المطابقات ونسب التشابه (Similarity Scores)
  const matches = [
    { title: 'Junior Software Engineer', score: 92, matchType: 'High Compatibility', description: 'Matched based on your Python, FastAPI, and Database skills.' },
    { title: 'Full Stack Developer', score: 85, matchType: 'Good Compatibility', description: 'Aligned with your frontend and backend technical stack.' },
    { title: 'Data Engineer', score: 78, matchType: 'Moderate Compatibility', description: 'Requires additional data pipeline and SQL optimization skills.' }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Best Matches & Similarity Scores</h1>
        <p className="text-xs text-slate-500 mt-1">Review top career profile alignments based on your extracted CV metrics.</p>
      </div>

      {/* Matches List */}
      <div className="space-y-4">
        {matches.map((match, index) => (
          <div key={index} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center justify-between hover:border-indigo-500 transition duration-200">
            <div>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold">
                {match.matchType}
              </span>
              <h3 className="text-sm font-bold text-slate-800 mt-2">{match.title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{match.description}</p>
            </div>
            
            <div className="text-right pl-4">
              <span className="text-xl font-extrabold text-emerald-600">{match.score}%</span>
              <p className="text-[10px] text-slate-400 font-medium">Similarity Score</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BestMatchesPage;