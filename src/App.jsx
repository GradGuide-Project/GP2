import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ResumePage from './pages/ResumePage';
import BestMatchesPage from './pages/BestMatchesPage';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <Routes>
        {/* صفحة الترحيب الأساسية (Landing Page) */}
        <Route path="/" element={<LandingPage />} />

        {/* صفحة تسجيل الدخول / إنشاء الحساب */}
        <Route path="/login" element={<LoginPage />} />

        {/* باقي صفحات النظام الداخلية مع القائمة الجانبية */}
        <Route
          path="/*"
          element={
            <div className="flex min-h-screen bg-slate-50">
              <Navbar />
              {/* بدون padding هنا: كل صفحة تتحكم في مسافاتها بنفسها (مثل ResumePage) */}
              <main className="min-w-0 flex-1">
                <Routes>
                  <Route path="/upload-cv" element={<ResumePage />} />

                  {/* Dashboard (Your career match) */}
                  <Route path="/best-matches" element={<BestMatchesPage />} />
                  <Route
                    path="/missing-skills"
                    element={
                      <div className="mx-auto max-w-4xl p-10">
                        <h1 className="mb-2 text-2xl font-bold text-slate-900">Missing Skills</h1>
                        <p className="text-xs text-slate-500">Skill gap analysis section.</p>
                      </div>
                    }
                  />
                  <Route
                    path="/recommendations"
                    element={
                      <div className="mx-auto max-w-4xl p-10">
                        <h1 className="mb-2 text-2xl font-bold text-slate-900">Recommendations</h1>
                        <p className="text-xs text-slate-500">Personalized recommendations section.</p>
                      </div>
                    }
                  />
                </Routes>
              </main>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;