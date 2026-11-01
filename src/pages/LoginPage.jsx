import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // هنا مستقبلاً نربط مع API الدخول الخاص بالـ Backend
    // حالياً ينقلك مباشرة لصفحة رفع الـ CV
    navigate('/upload-cv');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 font-sans">
      {/* Header Logo */}
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-lg">
          🎓
        </div>
        <span className="text-xl font-extrabold text-slate-900 tracking-wider">GRADGUIDE</span>
      </div>

      {/* Card */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 w-full max-w-md">
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-2">Welcome Back</h2>
        <p className="text-xs text-slate-400 text-center mb-8">Sign in to continue to your career guide</p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Email address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <button 
            type="submit" 
            className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition duration-200 mt-2"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;