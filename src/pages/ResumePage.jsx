import React from 'react';
import Navbar from '../components/Navbar';
import FileUpload from '../components/Resume/FileUpload';

function ResumePage() {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans">
      <Navbar />

      <main className="flex-1 p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Upload your CV
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              One PDF is all we need to find your path.
            </p>
          </div>

          <FileUpload />
        </div>
      </main>
    </div>
  );
}

export default ResumePage;