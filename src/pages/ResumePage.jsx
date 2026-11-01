import React, { useState, useEffect } from 'react';

function ResumePage() {
  const [fileName, setFileName] = useState('');
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);

  // أول ما تفتح الصفحة، نتأكد إذا فيه ملف محفوظ مسبقاً
  useEffect(() => {
    const savedFile = localStorage.getItem('uploadedCVName');
    const savedStatus = localStorage.getItem('isCVAnalyzed');
    if (savedFile) {
      setFileName(savedFile);
      setIsAnalyzed(savedStatus === 'true');
    }
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      const name = e.target.files[0].name;
      setFileName(name);
      setIsAnalyzed(false);
      // حفظ اسم الملف في ذاكرة المتصفح
      localStorage.setItem('uploadedCVName', name);
      localStorage.setItem('isCVAnalyzed', 'false');
    }
  };

  const handleAnalyze = () => {
    if (!fileName) {
      alert('Please select a PDF file first!');
      return;
    }
    
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsAnalyzed(true);
      localStorage.setItem('isCVAnalyzed', 'true');
    }, 1500);
  };

  // دالة لحذف الملف إذا رغبتِ في ذلك
  const handleRemoveFile = () => {
    setFileName('');
    setIsAnalyzed(false);
    localStorage.removeItem('uploadedCVName');
    localStorage.removeItem('isCVAnalyzed');
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upload & Analyze CV</h1>
          <p className="text-xs text-slate-500 mt-1">Extract skills and match with career profiles automatically.</p>
        </div>
        {fileName && (
          <button 
            onClick={handleRemoveFile}
            className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-bold text-xs hover:bg-rose-100 transition"
          >
            Remove CV
          </button>
        )}
      </div>

      {/* Upload Box Card */}
      <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-10 text-center hover:border-indigo-500 transition duration-200 mb-6">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-2xl mb-4">
          📄
        </div>
        <h3 className="text-sm font-bold text-slate-800 mb-1">
          {fileName ? fileName : 'Drop your CV here'}
        </h3>
        <p className="text-xs text-slate-400 mb-4">PDF only • up to 5 MB</p>
        
        <label className="inline-block px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs cursor-pointer hover:bg-indigo-100 transition">
          {fileName ? 'Change file' : 'Browse files'}
          <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      {/* Analyze Button */}
      <div className="flex justify-end mb-8">
        <button 
          onClick={handleAnalyze}
          disabled={loading}
          className="px-8 py-3.5 bg-indigo-600 text-white rounded-2xl font-bold text-xs shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition duration-200 flex items-center space-x-2"
        >
          {loading ? (
            <span>Extracting & Matching...</span>
          ) : (
            <span>Analyze & Match Profile</span>
          )}
        </button>
      </div>

      {/* Results Section */}
      {isAnalyzed && (
        <div className="space-y-6 animate-fadeIn">
          {/* 1. Extracted Skills */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center space-x-2">
              <span>✨</span>
              <span>1. Extracted Skills from CV</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Python', 'FastAPI', 'MySQL', 'React', 'Tailwind CSS', 'Git', 'Data Analysis'].map((skill, index) => (
                <span key={index} className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* 2. Match with Career Profile */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center space-x-2">
              <span>🎯</span>
              <span>2. Match with Career Profiles</span>
            </h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Junior Software Engineer</h4>
                  <p className="text-[10px] text-slate-400">Based on your technical stack</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-emerald-600">88%</span>
                  <p className="text-[10px] text-slate-400">Match Score</p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Full Stack Developer</h4>
                  <p className="text-[10px] text-slate-400">Frontend & Backend alignment</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-indigo-600">75%</span>
                  <p className="text-[10px] text-slate-400">Match Score</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumePage;