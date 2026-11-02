import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signUp, logIn } from '../services/auth';

/*
  الخطوط نفس اللي في LandingPage (Space Grotesk + Manrope + Cormorant Garamond).
  إذا أضفتيها في index.html ما تحتاجين تعيدينها.
*/

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";
const LOGO = "font-['Cormorant_Garamond',serif]";

// Concentric rings (diameters in px) at the bottom-right of the gradient panel
const RINGS = [368, 528, 688];

function Logo() {
  return (
    <div className="flex items-center gap-4">
      <svg width="45" height="37" viewBox="0 0 56 46" fill="none" aria-hidden="true">
        <path d="M28 4 L50 14 L28 24 L6 14 Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14 19 V29 C14 32 20 35 28 35 C36 35 42 32 42 29 V19" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M46 16 V28" stroke="#67e8f9" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="46" cy="31" r="1.6" fill="#67e8f9" />
        <path d="M2 41 C16 46 38 46 54 38" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className={`${LOGO} text-[21px] font-semibold tracking-[0.32em] text-white`}>
        GRADGUIDE
      </span>
    </div>
  );
}

function Field({ label, name, type = 'text', placeholder, minLength, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-slate-800">
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required
        minLength={minLength}
        className="mt-2 w-full border-0 border-b border-slate-200 bg-transparent py-3 text-[15px] text-slate-800 transition placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
      />
    </label>
  );
}

function LoginPage() {
  const [isLoginMode, setIsLoginMode] = useState(false);
  const navigate = useNavigate();

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // التحقق مما إذا كان المستخدم مسجل الدخول مسبقاً للانتقال المباشر
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
      navigate('/upload-cv');
    }
  }, [navigate]);

  const switchMode = (loginMode) => {
    setIsLoginMode(loginMode);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') || '');
    const password = String(data.get('password') || '');

    setLoading(true);
    try {
      if (isLoginMode) {
        await logIn({ email, password });
      } else {
        await signUp({
          fullName: String(data.get('fullName') || ''),
          email,
          major: String(data.get('major') || ''),
          graduationYear: String(data.get('graduationYear') || ''),
          password,
        });
      }
      // حفظ حالة تسجيل الدخول محلياً لكي لا يضطر للتسجيل في المرات القادمة
      localStorage.setItem('isLoggedIn', 'true');
      navigate('/upload-cv');
    } catch (err) {
      setError({ code: err.code, message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${BODY} grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-[3fr_5fr]`}>
      {/* ===== Left gradient panel ===== */}
      <div
        className="relative flex min-h-[256px] flex-col overflow-hidden p-8 text-white lg:min-h-screen lg:px-[58px] lg:py-8"
        style={{
          background:
            'linear-gradient(155deg, #2b2170 0%, #4338ca 28%, #2563b8 52%, #0891b2 78%, #0e9ab8 100%)',
        }}
      >
        {/* thin rings */}
        <div className="pointer-events-none absolute left-[88%] top-[87%]">
          {RINGS.map((size) => (
            <div
              key={size}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"
              style={{ width: size, height: size }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <Logo />
        </div>

        <div className="relative z-10 my-auto pt-10 lg:pt-24">
          <h1 className={`${HEADING} text-4xl font-semibold leading-[1.15] tracking-tight lg:text-4xl xl:text-[42px]`}>
            Your next chapter starts with <span className="text-cyan-300">one upload</span>.
          </h1>
        </div>
      </div>

      {/* ===== Right form panel ===== */}
      <div className="flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-[400px]">
          <div className="mb-12">
            <h2 className={`${HEADING} text-4xl font-bold tracking-tight text-slate-900 md:text-[35px]`}>
              {isLoginMode ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="mt-3 text-lg text-slate-700">
              {isLoginMode ? 'Don’t have an account?' : 'Already a member?'}{' '}
              <button
                type="button"
                onClick={() => switchMode(!isLoginMode)}
                className="font-medium text-indigo-600 hover:underline"
              >
                {isLoginMode ? 'Sign up' : 'Log in'}
              </button>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-9">
            {!isLoginMode && <Field label="Full name" name="fullName" placeholder="Sara Alqahtani" />}

            <Field label="Email" name="email" type="email" placeholder="name@example.com" />

            {!isLoginMode && (
              <div className="grid grid-cols-2 gap-6">
                <Field label="Major" name="major" placeholder="Computer Science" />
                <Field label="Graduation year" name="graduationYear" placeholder="2026" />
              </div>
            )}

            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              minLength={isLoginMode ? undefined : 8}
            />

            {error && (
              <p role="alert" className="!mt-6 text-[13px] font-medium text-rose-600">
                {error.message}{' '}
                {error.code === 'ACCOUNT_EXISTS' && (
                  <button type="button" onClick={() => switchMode(true)} className="underline">
                    Log in instead
                  </button>
                )}
                {error.code === 'NO_ACCOUNT' && (
                  <button type="button" onClick={() => switchMode(false)} className="underline">
                    Create an account
                  </button>
                )}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="!mt-12 w-full rounded-full bg-indigo-600 py-[14px] text-lg font-medium text-white transition hover:bg-indigo-700 disabled:opacity-70"
            >
              {loading ? 'Please wait…' : isLoginMode ? 'Log in' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;