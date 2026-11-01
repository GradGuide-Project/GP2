import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ResumePage from './pages/ResumePage';
import BestMatchesPage from './pages/BestMatchesPage';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <Routes>
        {/* صفحة تسجيل الدخول */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* صفحات النظام مع القائمة الجانبية */}
        <Route 
          path="/*" 
          element={
            <div className="flex bg-slate-50 min-h-screen">
              <Navbar />
              <main className="flex-1 p-10 overflow-y-auto">
                <Routes>
                  {/* لوحة التحكم */}
                  <Route path="/" element={
                    <div className="max-w-4xl mx-auto">
                      <h1 className="text-2xl font-bold text-slate-900 mb-2">Dashboard</h1>
                      <p className="text-xs text-slate-500">Welcome to GradGuide analytics platform.</p>
                    </div>
                  } />

                  {/* صفحة رفع السيرة الذاتية واستخراج المهارات والمطابقة */}
                  <Route path="/upload-cv" element={<ResumePage />} />

                  {/* صفحة أفضل المطابقات ونسب التشابه (مسؤوليتك) */}
                  <Route path="/best-matches" element={<BestMatchesPage />} />

                  {/* مسارات زميلتك */}
                  <Route path="/missing-skills" element={
                    <div className="max-w-4xl mx-auto">
                      <h1 className="text-2xl font-bold text-slate-900 mb-2">Missing Skills</h1>
                      <p className="text-xs text-slate-500">Skill gap analysis will appear here.</p>
                    </div>
                  } />

                  <Route path="/recommendations" element={
                    <div className="max-w-4xl mx-auto">
                      <h1 className="text-2xl font-bold text-slate-900 mb-2">Recommendations</h1>
                      <p className="text-xs text-slate-500">Personalized recommendations will appear here.</p>
                    </div>
                  } />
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