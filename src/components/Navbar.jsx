import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-100 p-6 flex flex-col justify-between min-h-screen">
      <div>
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-base">
            🎓
          </div>
          <span className="text-lg font-extrabold text-slate-900 tracking-wider">GRADGUIDE</span>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          <NavLink 
            to="/" 
            className={({ isActive }) => `flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-xs transition ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <span>📊</span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink 
            to="/upload-cv" 
            className={({ isActive }) => `flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-xs transition ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <span>📄</span>
            <span>Upload CV</span>
          </NavLink>

          <NavLink 
            to="/best-matches" 
            className={({ isActive }) => `flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-xs transition ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <span>🎯</span>
            <span>Best Matches</span>
          </NavLink>

          <NavLink 
            to="/missing-skills" 
            className={({ isActive }) => `flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-xs transition ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <span>🔍</span>
            <span>Missing Skills</span>
          </NavLink>

          <NavLink 
            to="/recommendations" 
            className={({ isActive }) => `flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold text-xs transition ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <span>💡</span>
            <span>Recommendations</span>
          </NavLink>
        </nav>
      </div>

      {/* User Account & Logout */}
      <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold text-xs">
            UA
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">User Account</p>
            <button 
              onClick={handleLogout}
              className="text-[10px] text-rose-500 hover:underline font-medium text-left"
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