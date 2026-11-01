import React, { useState } from 'react';
import API from '../../services/api';

function FileUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage('Please select a CV file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setMessage('');

    try {
      await API.post('/upload-cv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('CV uploaded and analyzed successfully!');
    } catch (error) {
      setMessage('Error uploading file. Please verify backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleUpload}>
        {/* Dropzone Box */}
        <div className="relative border-2 border-dashed border-slate-200 hover:border-indigo-300 transition-all p-16 rounded-3xl text-center cursor-pointer mb-6 group bg-white shadow-sm">
          <input 
            type="file" 
            accept=".pdf,.docx" 
            onChange={handleFileChange} 
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
          />
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">Drop your CV here</p>
              <p className="text-xs text-slate-400 mt-1">PDF only · up to 5 MB</p>
              <p className="text-xs text-indigo-600 font-medium mt-3 hover:underline">Browse files</p>
            </div>
          </div>
        </div>

        {/* Dynamic File Display */}
        {file && (
          <div className="bg-white p-4 rounded-2xl mb-6 flex items-center justify-between border border-slate-100 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs">
                PDF
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">{file.name}</p>
                <p className="text-[11px] text-slate-400">{(file.size / 1024).toFixed(0)} KB · Ready</p>
              </div>
            </div>
            <button 
              type="button" 
              onClick={() => setFile(null)}
              className="text-slate-400 hover:text-rose-500 font-bold text-base px-2"
            >
              ×
            </button>
          </div>
        )}
        
        {/* Action Button */}
        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="bg-indigo-600 text-white px-8 py-3 rounded-2xl hover:bg-indigo-700 transition duration-200 font-bold text-xs shadow-lg shadow-indigo-100 disabled:bg-indigo-300"
          >
            {loading ? 'Analyzing...' : 'Analyze my CV'}
          </button>
        </div>
      </form>

      {message && (
        <div className="mt-4 p-3 rounded-xl text-center text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200">
          {message}
        </div>
      )}
    </div>
  );
}

export default FileUpload;