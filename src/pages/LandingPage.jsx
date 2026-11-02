import React from 'react';
import { useNavigate } from 'react-router-dom';

/*
  الخطوط: أضيفي هذا السطر في index.html داخل <head>:

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Manrope:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
*/

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";
const LOGO = "font-['Cormorant_Garamond',serif]";

// Concentric circles (diameters in px) centered behind the hero
const CIRCLES = [560, 760, 960];

function Logo() {
  return (
    <div className="flex items-center gap-4">
      <svg width="45" height="37" viewBox="0 0 56 46" fill="none" aria-hidden="true">
        {/* cap top */}
        <path d="M28 4 L50 14 L28 24 L6 14 Z" stroke="#4f46e5" strokeWidth="1.8" strokeLinejoin="round" />
        {/* cap base */}
        <path d="M14 19 V29 C14 32 20 35 28 35 C36 35 42 32 42 29 V19" stroke="#4f46e5" strokeWidth="1.8" strokeLinecap="round" />
        {/* tassel */}
        <path d="M46 16 V28" stroke="#22b8cf" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="46" cy="31" r="1.6" fill="#22b8cf" />
        {/* underline swoosh */}
        <path d="M2 41 C16 46 38 46 54 38" stroke="#4f46e5" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className={`${LOGO} text-[21px] font-semibold tracking-[0.32em] text-slate-900`}>
        GRADGUIDE
      </span>
    </div>
  );
}

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className={`${BODY} relative min-h-screen overflow-hidden bg-slate-50 flex flex-col`}>
      {/* ===== Background: grid ===== */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* ===== Background: glow + circles ===== */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[46%]">
        {/* soft indigo glow */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: 720,
            height: 720,
            background:
              'radial-gradient(circle, rgba(129,140,248,0.38) 0%, rgba(165,180,252,0.28) 35%, rgba(199,210,254,0.10) 60%, transparent 72%)',
          }}
        />
        {/* thin cyan rings */}
        {CIRCLES.map((size) => (
          <div
            key={size}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/80"
            style={{ width: size, height: size }}
          />
        ))}
      </div>

      {/* ===== Header ===== */}
      <header className="relative z-10 flex w-full items-center justify-between px-6 py-8 md:px-[70px]">
        <Logo />
        <button
          onClick={() => navigate('/login')}
          className="rounded-full border border-slate-200 bg-white px-9 py-4 text-[12px] font-medium text-slate-900 shadow-sm transition hover:bg-slate-50"
        >
          Log in
        </button>
      </header>

      {/* ===== Floating card: top right ===== */}
      <div className="absolute right-[4%] top-[17%] z-10 hidden rotate-[4deg] rounded-2xl bg-white px-6 py-5 shadow-[0_20px_50px_-12px_rgba(99,102,241,0.25)] md:block">
        <p className={`${HEADING} text-[10px] font-medium uppercase tracking-[0.2em] text-cyan-700`}>
          Next step
        </p>
        <p className={`${HEADING} mt-1 text-[18px] font-medium text-slate-900`}>
          Tableau Fundamentals
        </p>
      </div>

      {/* ===== Floating card: bottom left ===== */}
      <div className="absolute bottom-[17%] left-[7.5%] z-10 hidden -rotate-[5deg] rounded-2xl bg-white px-6 py-5 shadow-[0_20px_50px_-12px_rgba(99,102,241,0.25)] md:block">
        <p className={`${HEADING} text-[10px] font-medium uppercase tracking-[0.2em] text-indigo-600`}>
          Your match
        </p>
        <div className="mt-1 flex items-center gap-3">
          <span className={`${HEADING} text-[18px] font-medium text-slate-900`}>Data Science</span>
          <span className={`${HEADING} rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-semibold text-white`}>
            87%
          </span>
        </div>
      </div>

      {/* ===== Hero ===== */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-16 pt-8 text-center">
        <p className={`${HEADING} mb-10 text-[10px] font-medium uppercase tracking-[0.25em] text-indigo-600`}>
          Career guidance for tech graduates
        </p>

        <h1 className={`${HEADING} mb-10 text-5xl font-bold leading-[1.1] tracking-tight text-slate-900 md:text-[61px]`}>
          Find the career your CV <span className="text-indigo-600">was made for.</span>
        </h1>

        <p className="mx-auto mb-12 max-w-xl text-lg font-normal leading-relaxed text-slate-500 md:text-xl">
          Upload your CV. GradGuide matches it with professional tech profiles and shows you
          exactly what to learn next.
        </p>

        <button
          onClick={() => navigate('/login')}
          className="rounded-full bg-indigo-600 px-9 py-4 text-[14px] font-medium text-white shadow-lg shadow-indigo-300/40 transition hover:bg-indigo-700"
        >
          Get started
        </button>
      </main>

      {/* ===== Footer steps (احذفيه إذا مو موجود في الفيقما) ===== */}
      <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 gap-3 border-t border-slate-200/70 px-6 py-6 text-sm font-semibold text-slate-400 md:grid-cols-3">
        <div><span className="mr-2 font-bold text-indigo-600">01</span>Upload your CV</div>
        <div className="md:text-center"><span className="mr-2 font-bold text-slate-300">02</span>Get matched to a career path</div>
        <div className="md:text-right"><span className="mr-2 font-bold text-slate-300">03</span>Close your skill gaps</div>
      </div>
    </div>
  );
}

export default LandingPage;