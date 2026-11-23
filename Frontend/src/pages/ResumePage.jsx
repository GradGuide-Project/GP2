
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeCV } from '../services/analysis';

const HEADING = "font-['Space_Grotesk',sans-serif]";

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const RESULTS_PATH = '/best-matches';
const REDIRECT_MS = 1600;

const ANALYSIS_STEPS = [
  'Extracting text from your CV',
  'Comparing with professional profiles',
  'Finding your skill gaps',
  'Building your learning plan',
];

const PROGRESS = [0, 22, 45, 72, 100];

function formatSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function UploadArrow() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 16V4.5" />
      <path d="M7 9.5l5-5 5 5" />
      <path d="M4 20h16" />
    </svg>
  );
}

function AnalysisProgress({ fileName, step }) {
  const ready = step === 4;

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-[480px]" aria-live="polite">

        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-indigo-600">
          {ready ? 'Completed' : `Step ${step} of 4`}
        </p>

        <h1
          className={`${HEADING} mt-3 text-[37px] font-bold tracking-tight text-slate-900`}
        >
          {ready ? 'Your results are ready' : 'Reading your CV…'}
        </h1>

        <p className="mt-3 truncate text-[14px] text-slate-600">
          {fileName}
        </p>

        {/* Progress bar */}
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={PROGRESS[step]}
          className="mt-8 h-[4px] w-full overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-[width] duration-700 ease-out"
            style={{ width: `${PROGRESS[step]}%` }}
          />
        </div>

        {/* Analysis steps */}
        <ul className="mt-10 space-y-[16px]">
          {ANALYSIS_STEPS.map((label, i) => {
            const n = i + 1;
            const done = ready || step > n;
            const active = !ready && step === n;

            return (
              <li
                key={label}
                className="flex h-[24px] items-center gap-[16px]"
              >
                <span
                  className={`h-[11px] w-[11px] shrink-0 rounded-full transition-colors duration-300 ${
                    done
                      ? 'bg-indigo-600'
                      : active
                      ? 'border-2 border-indigo-600 bg-white'
                      : 'border-2 border-slate-200 bg-white'
                  }`}
                />

                <span
                  className={`text-[16px] transition-colors duration-300 ${
                    done
                      ? 'text-slate-900'
                      : active
                      ? 'font-medium text-indigo-600'
                      : 'text-slate-500'
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function ResumePage() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const [step, setStep] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Navigate only after all API operations succeed.
  useEffect(() => {
    if (step !== 4) return;

    const timer = setTimeout(() => {
      navigate(RESULTS_PATH);
    }, REDIRECT_MS);

    return () => clearTimeout(timer);
  }, [step, navigate]);

  // Validate the selected PDF.
  const acceptFile = async (picked) => {
    if (!picked || isAnalyzing) return;

    setError('');
    setFile(null);

    if (
      picked.type !== 'application/pdf' &&
      !picked.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Only PDF files are supported.');
      return;
    }

    if (picked.size > MAX_SIZE) {
      setError('This file is larger than 10 MB.');
      return;
    }

    if (picked.size === 0) {
      setError('The selected PDF is empty.');
      return;
    }

    try {
      const header = await picked.slice(0, 5).text();

      if (header !== '%PDF-') {
        setError('This file is not a valid PDF.');
        return;
      }

      setFile(picked);
    } catch {
      setError('Unable to read the selected file.');
    }
  };

  const handleFileChange = (e) => {
    acceptFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    if (isAnalyzing) return;

    acceptFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    if (isAnalyzing) return;

    setFile(null);
    setError('');
  };

  // Real CV upload + Hybrid ML + Gemini pipeline.
  const handleAnalyze = async () => {
    if (!file || isAnalyzing) return;

    setError('');
    setIsAnalyzing(true);
    setStep(1);

    try {
      await analyzeCV(file, (currentStep) => {
        // Keep the final step reserved for completed results.
        if (currentStep >= 1 && currentStep <= 3) {
          setStep(currentStep);
        }
      });

      // All operations completed successfully.
      localStorage.setItem('isCVAnalyzed', 'true');
      setStep(4);
    } catch (err) {
      console.error('CV analysis failed:', err);

      setStep(0);
      setError(
        err.message || 'Analysis failed. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (step > 0) {
    return (
      <AnalysisProgress
        fileName={file?.name || ''}
        step={step}
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[992px] flex-col px-6 pb-10 pt-12 md:px-[54px] md:pt-[50px]">

      <h1
        className={`${HEADING} text-4xl font-bold tracking-tight text-slate-900 md:text-[37px]`}
      >
        Upload your CV
      </h1>

      <p className="mt-3 text-lg text-slate-500">
        One PDF is all we need to find your path.
      </p>

      {/* Upload area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();

          if (!isAnalyzing) {
            setDragging(true);
          }
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-8 flex min-h-[288px] flex-1 flex-col items-center justify-center rounded-[26px] border-2 border-dashed border-indigo-600 px-6 text-center shadow-[0_20px_60px_-24px_rgba(99,102,241,0.3)] transition ${
          dragging ? 'bg-indigo-50' : 'bg-white'
        }`}
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyan-50 text-teal-700">
          <UploadArrow />
        </div>

        <h2
          className={`${HEADING} mt-6 text-[24px] font-medium text-slate-900`}
        >
          Drop your CV here
        </h2>

        <p className="mt-3 text-[12px] text-slate-500">
          PDF only · up to 10 MB
        </p>

        <label className="mt-5 cursor-pointer text-[14px] font-medium text-indigo-600 hover:underline">
          Browse files

          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            disabled={isAnalyzing}
            className="hidden"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="mt-4 text-sm font-medium text-rose-600"
          >
            {error}
          </p>
        )}
      </div>

      {/* Selected CV */}
      {file && (
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">

          <div className="flex min-w-0 flex-1 items-center gap-4 rounded-2xl border border-slate-200/70 bg-white px-5 py-4">

            <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[10px] font-semibold text-indigo-600">
              PDF
            </div>

            <div className="min-w-0">
              <p className="truncate text-[15px] text-slate-900">
                {file.name}
              </p>

              <p className="text-[12px] text-slate-500">
                {formatSize(file.size)} · Ready
              </p>
            </div>

            <button
              type="button"
              onClick={handleRemoveFile}
              disabled={isAnalyzing}
              title="Remove file"
              aria-label="Remove file"
              className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="rounded-full bg-indigo-600 px-10 py-[14px] text-lg font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze my CV'}
          </button>
        </div>
      )}
    </div>
  );
}

export default ResumePage;
