import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const HEADING = "font-['Space_Grotesk',sans-serif]";
const BODY = "font-['Manrope',sans-serif]";
const LOGO = "font-['Cormorant_Garamond',serif]";

/* ---------- Icons (inline SVG, no extra dependency) ---------- */
function Icon({ children }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const DashboardIcon = () => (
  <Icon>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </Icon>
);
const MissingSkillsIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.2" />
  </Icon>
);
const RecommendationsIcon = () => (
  <Icon>
    <rect x="4.5" y="3.5" width="15" height="17" rx="2.5" />
    <path d="M4.5 15.5h15" />
  </Icon>
);
const UploadIcon = () => (
  <Icon>
    <path d="M12 16V4.5" />
    <path d="M7 9.5l5-5 5 5" />
    <path d="M4 20h16" />
  </Icon>
);

/* ---------- Logo (dark version) ---------- */
function Logo() {
  return (
    <div className="flex items-center gap-3">
      <svg width="38" height="32" viewBox="0 0 56 46" fill="none" aria-hidden="true">
        <path d="M28 4 L50 14 L28 24 L6 14 Z" stroke="#4f46e5" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14 19 V29 C14 32 20 35 28 35 C36 35 42 32 42 29 V19" stroke="#4f46e5" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M46 16 V28" stroke="#22b8cf" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="46" cy="31" r="1.6" fill="#22b8cf" />
        <path d="M2 41 C16 46 38 46 54 38" stroke="#4f46e5" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className={`${LOGO} text-[18px] font-semibold tracking-[0.3em] text-slate-900`}>
        GRADGUIDE
      </span>
    </div>
  );
}

/* Dashboard يوديه حالياً على /best-matches لأنه المسار الموجود في App.jsx */
const NAV_ITEMS = [
  { to: '/best-matches', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/missing-skills', label: 'Missing skills', Icon: MissingSkillsIcon },
  { to: '/recommendations', label: 'Recommendations', Icon: RecommendationsIcon },
  { to: '/upload-cv', label: 'Upload CV', Icon: UploadIcon },
];

const STORAGE_KEYS = ['userName', 'uploadedCVName', 'uploadedCVSize', 'isCVAnalyzed'];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

function Navbar() {
  const navigate = useNavigate();

  // اسم المستخدم المسجّل (يتخزن من صفحة Login)، وإذا ما فيه يظهر Guest
  const userName = localStorage.getItem('userName') || 'Guest';

  const handleLogout = () => {
    STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    navigate('/login');
  };

  return (
    <aside className={`${BODY} sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-200/70 bg-white md:flex`}>
      <div className="px-8 pb-10 pt-10">
        <Logo />
      </div>

      <nav className="flex flex-col gap-2 px-[18px]">
        {NAV_ITEMS.map(({ to, label, Icon: NavIcon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-xl px-5 py-[12px] text-[14px] transition ${
                isActive
                  ? 'bg-indigo-50 font-medium text-indigo-600'
                  : 'text-slate-700 hover:bg-slate-50'
              }`
            }
          >
            <NavIcon />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="mx-6 mt-auto border-t border-slate-200 py-6">
        <div className="flex items-center gap-4 px-2">
          <div
            className={`${HEADING} flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-50 text-sm font-semibold text-teal-700`}
          >
            {getInitials(userName)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-medium text-slate-900">{userName}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="text-[12px] text-slate-500 hover:text-indigo-600"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Navbar;