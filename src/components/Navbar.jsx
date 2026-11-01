import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ userName = "User Account", userInitials = "UA" }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col justify-between h-screen p-6 sticky top-0 font-sans">
      <div>
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-sm">
            🎓
          </div>
          <span className="text-sm font-extrabold text-slate-900 tracking-wider">GRADGUIDE</span>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          <Link 
            to="/" 
            className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${isActive('/') ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <span>📊</span>
            <span>Dashboard</span>
          </Link>

          <Link 
            to="/missing-skills" 
            className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${isActive('/missing-skills') ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <span>🔍</span>
            <span>Missing skills</span>
          </Link>

          <Link 
            to="/recommendations" 
            className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${isActive('/recommendations') ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <span>💡</span>
            <span>Recommendations</span>
          </Link>

          <Link 
            to="/upload-cv" 
            className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${isActive('/upload-cv') || isActive('/') ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <span>⬆️</span>
            <span>Upload CV</span>
          </Link>
        </nav>
      </div>

      {/* General User Profile Footer */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
            {userInitials}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">{userName}</p>
            <button className="text-[11px] text-slate-400 hover:text-rose-500 transition">Log out</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Navbar;