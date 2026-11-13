import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ResumePage from './pages/ResumePage';
import BestMatchesPage from './pages/BestMatchesPage';
import MissingSkillsPage from './pages/MissingSkillsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/*"
          element={
            <div className="flex min-h-screen bg-slate-50">
              <Navbar />
              <main className="min-w-0 flex-1">
                <Routes>
                  <Route path="/upload-cv" element={<ResumePage />} />
                  <Route path="/best-matches" element={<BestMatchesPage />} />
                  <Route path="/missing-skills" element={<MissingSkillsPage />} />
                  <Route path="/recommendations" element={<RecommendationsPage />} />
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